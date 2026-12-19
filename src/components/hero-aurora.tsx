"use client";

import { useEffect, useRef } from "react";
import { Color, Mesh, Program, Renderer, Triangle } from "ogl";

/*
 * Adapted from React Bits Aurora (TS/Tailwind, OGL version):
 * https://github.com/DavidHDev/react-bits/tree/c83b5e7e026f/src/ts-tailwind/Backgrounds/Aurora
 *
 * MIT + Commons Clause License Condition v1.0
 * Copyright (c) 2025 David Haz
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, and distribute the Software as part of
 * an application, website, or product, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * You may use this Software, including for any commercial purpose, so long as
 * you do not sell, sublicense, or redistribute the components themselves-whether
 * alone, in a bundle, or as a ported version.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

const vertex = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragment = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uPointer;
uniform vec3 uAccent;
out vec4 fragmentColor;

vec3 permute(vec3 x) {
  return mod(((x * 34.0) + 1.0) * x, 289.0);
}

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

float bell(float distance, float width) {
  float x = distance / width;
  return exp(-x * x);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float reach = bell(uv.x - uPointer.x, 0.25) * uPointer.z;
  float wave = snoise(vec2(uv.x * 1.7 + uTime * 0.15, 0.8 + uTime * 0.12));
  float folded = snoise(vec2(uv.x * 3.1 - uTime * 0.09, 3.2 + uTime * 0.17));
  float ridge = 0.40 + uv.x * 0.30 + wave * 0.16;
  ridge += clamp((uPointer.y - ridge) * 0.20, -0.065, 0.065) * reach;

  float outer = bell(uv.y - ridge + 0.02, 0.25) * 0.13;
  float crest = bell(uv.y - ridge - folded * 0.07, 0.115) * 0.15;
  float light = (outer + crest) * (0.8 + reach * 0.16);
  vec3 color = mix(uAccent * vec3(0.50, 0.63, 0.88), uAccent, smoothstep(0.22, 0.92, uv.x));

  fragmentColor = vec4(color, light);
}
`;

function mountAurora(layer: HTMLDivElement, hero: HTMLElement) {
  const canvas = document.createElement("canvas");
  const contextOptions = {
    alpha: true,
    depth: false,
    antialias: false,
    premultipliedAlpha: false,
    powerPreference: "low-power",
  } as const;
  if (!canvas.getContext("webgl2", contextOptions)) return;

  const renderer = new Renderer({ ...contextOptions, canvas });
  const { gl } = renderer;
  const geometry = new Triangle(gl);
  const uniforms = {
    uResolution: { value: [1, 1] },
    uTime: { value: 0 },
    uPointer: { value: [0.5, 0.5, 0] },
    uAccent: { value: new Color(getComputedStyle(layer).getPropertyValue("--accent-color").trim()) },
  };
  const program = new Program(gl, { vertex, fragment, uniforms, depthTest: false, depthWrite: false });
  const mesh = new Mesh(gl, { geometry, program });
  const target = [0.5, 0.5, 0];
  let frame = 0;
  let previous = 0;
  let inView = false;
  let contextLost = false;

  function resize() {
    const width = Math.max(1, layer.clientWidth);
    const height = Math.max(1, layer.clientHeight);
    renderer.dpr = Math.min(1, 1400 / width);
    renderer.setSize(width, height);
    uniforms.uResolution.value = [canvas.width, canvas.height];
  }

  function paint(now: number) {
    frame = requestAnimationFrame(paint);
    if (previous && now - previous < 31) return;
    const elapsed = previous ? Math.min((now - previous) / 1000, 0.05) : 0;
    previous = now;
    uniforms.uTime.value += elapsed;
    const pointer = uniforms.uPointer.value;
    const ease = 1 - Math.exp(-5 * elapsed);
    for (let axis = 0; axis < pointer.length; axis++) {
      pointer[axis] += (target[axis] - pointer[axis]) * ease;
    }
    renderer.render({ scene: mesh });
  }

  function syncPlayback() {
    if (inView && !document.hidden && !contextLost) {
      if (!frame) frame = requestAnimationFrame(paint);
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
    }
  }

  function onPointerMove(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    const rect = hero.getBoundingClientRect();
    target[0] = (event.clientX - rect.left) / rect.width;
    target[1] = 1 - (event.clientY - rect.top) / rect.height;
    target[2] = 1;
  }

  function onPointerLeave() {
    target[2] = 0;
  }

  function onContextLost() {
    contextLost = true;
    canvas.remove();
    syncPlayback();
  }

  function dispose() {
    geometry.remove();
    program.remove();
    canvas.remove();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  }

  if (!gl.getProgramParameter(program.program, gl.LINK_STATUS)) {
    dispose();
    return;
  }

  const resizeObserver = new ResizeObserver(resize);
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncPlayback();
  });

  canvas.addEventListener("webglcontextlost", onContextLost);
  layer.appendChild(canvas);
  resize();
  resizeObserver.observe(layer);
  intersectionObserver.observe(hero);
  document.addEventListener("visibilitychange", syncPlayback);
  hero.addEventListener("pointermove", onPointerMove, { passive: true });
  hero.addEventListener("pointerleave", onPointerLeave);

  return () => {
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    document.removeEventListener("visibilitychange", syncPlayback);
    hero.removeEventListener("pointermove", onPointerMove);
    hero.removeEventListener("pointerleave", onPointerLeave);
    canvas.removeEventListener("webglcontextlost", onContextLost);
    dispose();
  };
}

export function HeroAurora() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const hero = layer?.parentElement;
    if (!layer || !hero) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dispose: (() => void) | undefined;

    const syncMotion = () => {
      dispose?.();
      dispose = motion.matches ? undefined : mountAurora(layer, hero);
    };

    syncMotion();
    motion.addEventListener("change", syncMotion);
    return () => {
      motion.removeEventListener("change", syncMotion);
      dispose?.();
    };
  }, []);

  return <div ref={layerRef} className="hero-background" aria-hidden="true" />;
}
