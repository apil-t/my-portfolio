"use client";

import { useEffect, useRef } from "react";
import { Mesh, Program, Renderer, Triangle } from "ogl";

/*
 * Site-wide survey-map background: a flat contour field drawn in one fragment
 * shader. The terrain pans slower than the page, rises under the cursor, and
 * raises a hill beneath every element marked with [data-peak].
 */

const MAX_PEAKS = 12;

const vertex = /* glsl */ `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragment = /* glsl */ `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uDpr;
uniform float uTime;
uniform float uScroll;
uniform vec3 uPointer;
uniform float uIntro;
uniform vec4 uPeaks[${MAX_PEAKS}];
uniform int uPeakCount;
uniform vec3 uLine;
uniform vec3 uTint;
out vec4 fragColor;

vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m *= m;
  m *= m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 a0 = x - floor(x + 0.5);
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += amp * snoise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    amp *= 0.5;
  }
  return sum;
}

void main() {
  vec2 css = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y) / uDpr;
  vec2 doc = css + vec2(0.0, uScroll);
  vec2 p = vec2(css.x, css.y + uScroll * 0.45) / 640.0;

  float t = uTime * 0.014;
  vec2 warp = vec2(snoise(p * 0.55 + vec2(t, 1.7)), snoise(p * 0.55 + vec2(4.1, -t)));
  float h = fbm(p + warp * 0.32) * 0.5 + 0.5;

  for (int i = 0; i < ${MAX_PEAKS}; i++) {
    if (i >= uPeakCount) break;
    vec4 peak = uPeaks[i];
    vec2 d = (doc - peak.xy) / peak.z;
    h += peak.w * exp(-dot(d, d));
  }

  vec2 dp = (css - uPointer.xy) / 190.0;
  float hill = uPointer.z * exp(-dot(dp, dp));
  h += 0.2 * hill;

  float n = h * 15.0;
  float g = abs(fract(n + 0.5) - 0.5) / max(fwidth(n), 1e-4);
  bool major = mod(floor(n + 0.5), 5.0) < 0.5;
  float width = (major ? 1.05 : 0.55) * uDpr;
  float line = 1.0 - smoothstep(width - 0.5, width + 0.75, g);

  float threshold = mix(1.5, -0.4, uIntro);
  float reveal = smoothstep(threshold, threshold + 0.12, h);
  float lineAlpha = line * reveal * (major ? 0.6 : 0.32) * (1.0 + hill * 0.55);
  float tintAlpha = smoothstep(0.6, 1.25, h) * 0.3 * reveal;

  float alpha = lineAlpha + tintAlpha * (1.0 - lineAlpha);
  vec3 color = (uLine * lineAlpha + uTint * tintAlpha * (1.0 - lineAlpha)) / max(alpha, 1e-4);
  fragColor = vec4(color, alpha);
}
`;

function cssColor(element: Element, name: string) {
  const probe = document.createElement("span");
  probe.style.color = getComputedStyle(element).getPropertyValue(name).trim();
  document.body.appendChild(probe);
  const [r, g, b] = getComputedStyle(probe).color.match(/\d+(\.\d+)?/g)!.map(Number);
  probe.remove();
  return [r / 255, g / 255, b / 255];
}

function mountField(layer: HTMLDivElement, reducedMotion: boolean) {
  const canvas = document.createElement("canvas");
  const options = { alpha: true, depth: false, antialias: false, premultipliedAlpha: false, powerPreference: "low-power" } as const;
  if (!canvas.getContext("webgl2", options)) return;

  const renderer = new Renderer({ ...options, canvas, webgl: 2 });
  const { gl } = renderer;
  const geometry = new Triangle(gl);
  // OGL only treats plain arrays (not typed arrays) as uniform arrays.
  const peaks: number[] = new Array(MAX_PEAKS * 4).fill(0);
  const uniforms = {
    uResolution: { value: [1, 1] },
    uDpr: { value: 1 },
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uPointer: { value: [0, 0, 0] },
    uIntro: { value: reducedMotion ? 1 : 0 },
    uPeaks: { value: peaks },
    uPeakCount: { value: 0 },
    uLine: { value: cssColor(layer, "--contour") },
    uTint: { value: cssColor(layer, "--relief") },
  };
  const program = new Program(gl, { vertex, fragment, uniforms, transparent: true, depthTest: false, depthWrite: false });
  if (!gl.getProgramParameter(program.program, gl.LINK_STATUS)) {
    geometry.remove();
    program.remove();
    return;
  }
  const mesh = new Mesh(gl, { geometry, program });
  const target = [0, 0, 0];
  let touchUntil = 0;
  let frame = 0;
  let previous = 0;
  let lost = false;

  function measurePeaks() {
    const elements = document.querySelectorAll<HTMLElement>("[data-peak]");
    let count = 0;
    for (const element of elements) {
      if (count === MAX_PEAKS) break;
      const rect = element.getBoundingClientRect();
      if (!rect.width) continue;
      const offset = count * 4;
      peaks[offset] = rect.left + rect.width / 2;
      peaks[offset + 1] = rect.top + rect.height / 2 + window.scrollY;
      peaks[offset + 2] = Number(element.dataset.peakRadius ?? 150);
      peaks[offset + 3] = Number(element.dataset.peak || 0.4);
      count++;
    }
    uniforms.uPeakCount.value = count;
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.dpr = dpr;
    renderer.setSize(layer.clientWidth, layer.clientHeight);
    uniforms.uResolution.value = [canvas.width, canvas.height];
    uniforms.uDpr.value = dpr;
    measurePeaks();
    draw();
  }

  function draw() {
    if (lost) return;
    uniforms.uScroll.value = window.scrollY;
    renderer.render({ scene: mesh });
  }

  function paint(now: number) {
    frame = requestAnimationFrame(paint);
    if (previous && now - previous < 32) return;
    const elapsed = previous ? Math.min((now - previous) / 1000, 0.05) : 0;
    previous = now;
    uniforms.uTime.value += elapsed;
    uniforms.uIntro.value = Math.min(1, uniforms.uIntro.value + elapsed / 1.1);
    if (touchUntil && now > touchUntil) {
      target[2] = 0;
      touchUntil = 0;
    }
    const pointer = uniforms.uPointer.value;
    const ease = 1 - Math.exp(-6 * elapsed);
    for (let axis = 0; axis < 3; axis++) pointer[axis] += (target[axis] - pointer[axis]) * ease;
    draw();
  }

  function sync() {
    if (!reducedMotion && !document.hidden && !lost) {
      if (!frame) frame = requestAnimationFrame(paint);
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
    }
  }

  function onPointerMove(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    target[0] = event.clientX;
    target[1] = event.clientY;
    target[2] = 1;
  }

  function onPointerDown(event: PointerEvent) {
    if (event.pointerType !== "touch") return;
    target[0] = event.clientX;
    target[1] = event.clientY;
    target[2] = 1;
    touchUntil = performance.now() + 700;
  }

  function onPointerOut(event: PointerEvent) {
    if (!event.relatedTarget) target[2] = 0;
  }

  function onContextLost() {
    lost = true;
    canvas.remove();
    sync();
  }

  const resizeObserver = new ResizeObserver(resize);
  const contentObserver = new ResizeObserver(measurePeaks);

  canvas.addEventListener("webglcontextlost", onContextLost);
  layer.appendChild(canvas);
  resizeObserver.observe(layer);
  contentObserver.observe(document.body);
  document.fonts?.ready.then(measurePeaks);
  document.addEventListener("visibilitychange", sync);
  if (reducedMotion) {
    window.addEventListener("scroll", draw, { passive: true });
  } else {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("pointerout", onPointerOut);
  }
  resize();
  sync();

  return () => {
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    contentObserver.disconnect();
    document.removeEventListener("visibilitychange", sync);
    window.removeEventListener("scroll", draw);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerdown", onPointerDown);
    document.removeEventListener("pointerout", onPointerOut);
    canvas.removeEventListener("webglcontextlost", onContextLost);
    geometry.remove();
    program.remove();
    canvas.remove();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}

export function TopoField() {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = layer.current;
    if (!element) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dispose: (() => void) | undefined;
    const mount = () => {
      dispose?.();
      dispose = mountField(element, motion.matches);
    };
    mount();
    motion.addEventListener("change", mount);
    return () => {
      motion.removeEventListener("change", mount);
      dispose?.();
    };
  }, []);

  return <div ref={layer} className="topo-field" aria-hidden="true" />;
}
