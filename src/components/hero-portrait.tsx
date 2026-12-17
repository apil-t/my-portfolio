"use client";

import Image from "next/image";
import { Geometry, Mesh, Program, Renderer } from "ogl";
import { useEffect, useRef, useState } from "react";
import poster from "@/assets/portrait-particles.webp";
import portrait from "@/assets/portrait-source.webp";
import { PortraitTechNodes } from "@/components/portrait-tech-nodes";
import { samplePortrait } from "@/components/portrait-point-data";
import styles from "./hero-portrait.module.css";

const vertex = /* glsl */ `
  attribute vec3 position;
  attribute vec3 aTone;
  uniform float uTime;
  uniform float uAspect;
  uniform float uScale;
  uniform float uStrength;
  uniform vec2 uPointer;
  uniform vec2 uRipple;
  uniform float uRippleTime;
  varying vec3 vColor;
  varying float vOpacity;

  void main() {
    float seed = aTone.z;
    float phase = seed * 6.2831853;
    float yaw = sin(uTime * 0.23) * 0.12 + uPointer.x * uStrength * 0.085;
    float pitch = uPointer.y * uStrength * 0.06;
    vec2 point = position.xy;
    point.x = point.x * cos(yaw) + position.z * sin(yaw) * 1.5;
    point.y += position.z * sin(pitch) + sin(uTime * 0.48) * 0.018;
    point += vec2(cos(uTime * 0.65 + phase), sin(uTime * 0.5 + phase)) * (0.0015 + seed * 0.0025);

    float formation = 1.0 - smoothstep(0.0, 1.55, uTime);
    point += vec2(cos(phase), sin(phase)) * (0.035 + seed * 0.12) * formation;

    vec2 aspect = vec2(uAspect, 1.0);
    vec2 delta = (point - uPointer) * aspect;
    float distanceToPointer = length(delta);
    float repel = 1.0 - smoothstep(0.01, 0.34, distanceToPointer);
    vec2 direction = delta / max(distanceToPointer, 0.025);
    point += (direction * (0.14 + seed * 0.086) + vec2(-direction.y, direction.x) * 0.055)
      * repel * uStrength / aspect;

    vec2 rippleDelta = (point - uRipple) * aspect;
    float rippleDistance = length(rippleDelta);
    float wave = (1.0 - smoothstep(0.0, 0.16, abs(rippleDistance - uRippleTime * 0.75)))
      * (1.0 - smoothstep(0.1, 0.9, uRippleTime));
    point += rippleDelta / max(rippleDistance, 0.04) * wave * (0.065 + seed * 0.045) / aspect;

    float tone = smoothstep(0.04, 0.94, aTone.x);
    float energy = max(repel * uStrength * 0.72, wave * 0.6);
    vColor = mix(vec3(0.57, 0.43, 0.28), vec3(1.0, 0.91, 0.76), min(1.0, tone + energy * 0.18));
    vOpacity = min(1.0, (0.24 + tone * 0.88) * aTone.y * (0.92 + seed * 0.16) + energy * 0.24);
    gl_Position = vec4(point, 0.0, 1.0);
    gl_PointSize = max(1.0, mix(1.05, 2.35, tone) * (0.81 + seed * 0.38 + energy * 0.4) * uScale);
  }
`;

const fragment = /* glsl */ `
  precision mediump float;
  varying vec3 vColor;
  varying float vOpacity;

  void main() {
    float radius = length(gl_PointCoord - 0.5);
    float alpha = 1.0 - smoothstep(0.19, 0.5, radius);
    gl_FragColor = vec4(vColor, alpha * vOpacity);
  }
`;

export function HeroPortrait() {
  const figure = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const element = figure.current;
    const surface = canvas.current;
    if (!element || !surface) return;
    const host = element;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const image = new window.Image();
    const attributes = { alpha: true, antialias: false, depth: false };
    let visible = false;
    let disposed = false;
    let frame = 0;
    let release: (() => void) | undefined;
    let startRendering: (() => void) | undefined;

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    }

    function sync() {
      if (visible && !document.hidden && !motion.matches) startRendering?.();
      else stop();
    }

    const load = () => {
      if (disposed || startRendering || motion.matches || !visible || document.hidden || !image.naturalWidth) return;
      const context = surface.getContext("webgl2", attributes);
      if (!context || !("isContextLost" in context) || context.isContextLost()) return;

      const width = host.clientWidth;
      const cloud = samplePortrait(image, width < 365 ? 190 : 260);
      if (!cloud) return;

      const renderer = new Renderer({
        canvas: surface,
        ...attributes,
        dpr: Math.min(window.devicePixelRatio, 2),
        premultipliedAlpha: true,
      });
      const { gl } = renderer;
      gl.clearColor(0, 0, 0, 0);

      const geometry = new Geometry(gl, {
        position: { size: 3, data: cloud.positions },
        aTone: { size: 3, data: cloud.tones },
      });
      const uniforms = {
        uTime: { value: 0 },
        uAspect: { value: 1 },
        uScale: { value: 1 },
        uStrength: { value: 0 },
        uPointer: { value: [0, 0] },
        uRipple: { value: [0, 0] },
        uRippleTime: { value: 1 },
      };
      const program = new Program(gl, {
        vertex, fragment, uniforms, transparent: true, depthTest: false, depthWrite: false,
      });
      program.setBlendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const scene = new Mesh(gl, { geometry, program, mode: gl.POINTS, frustumCulled: false });
      let touch: number | null = null;
      let pointerActive = false;
      let previous = 0;
      const target = [0, 0];

      function resize() {
        const { width, height } = host.getBoundingClientRect();
        if (!width || !height) return;
        renderer.setSize(width, height);
        uniforms.uAspect.value = width / height;
        uniforms.uScale.value = renderer.dpr * Math.max(0.65, width / 490);
      }

      function move(event: PointerEvent) {
        if (event.pointerType === "touch" && event.pointerId !== touch) return;
        const { left, top, width, height } = host.getBoundingClientRect();
        target[0] = (event.clientX - left) / width * 2 - 1;
        target[1] = 1 - (event.clientY - top) / height * 2;
        pointerActive = true;
      }

      function press(event: PointerEvent) {
        if (event.target instanceof Element && event.target.closest("button")) return;
        if (event.pointerType === "touch") touch = event.pointerId;
        move(event);
        uniforms.uRipple.value = [...target];
        uniforms.uRippleTime.value = 0;
      }

      function leave() {
        touch = null;
        pointerActive = false;
      }

      function releaseTouch(event: PointerEvent) {
        if (event.pointerId === touch) leave();
      }

      function render(now: number) {
        const delta = Math.min(0.05, previous ? (now - previous) / 1000 : 0.016);
        previous = now;
        const follow = 1 - Math.exp(-delta * 10);
        uniforms.uTime.value += delta;
        uniforms.uRippleTime.value += delta;
        uniforms.uStrength.value += (Number(pointerActive) - uniforms.uStrength.value) * follow;
        const pointer = uniforms.uPointer.value;
        pointer[0] += (target[0] - pointer[0]) * follow;
        pointer[1] += (target[1] - pointer[1]) * follow;
        renderer.render({ scene, sort: false });
        frame = requestAnimationFrame(render);
      }

      const size = new ResizeObserver(resize);
      size.observe(host);
      resize();
      host.addEventListener("pointermove", move, { passive: true });
      host.addEventListener("pointerdown", press, { passive: true });
      host.addEventListener("pointerleave", leave);
      host.addEventListener("pointercancel", leave);
      window.addEventListener("pointerup", releaseTouch);
      window.addEventListener("blur", leave);

      startRendering = () => {
        if (frame) return;
        previous = 0;
        frame = requestAnimationFrame(render);
      };
      release = () => {
        size.disconnect();
        host.removeEventListener("pointermove", move);
        host.removeEventListener("pointerdown", press);
        host.removeEventListener("pointerleave", leave);
        host.removeEventListener("pointercancel", leave);
        window.removeEventListener("pointerup", releaseTouch);
        window.removeEventListener("blur", leave);
        geometry.remove();
        program.remove();
      };
      setReady(true);
      sync();
    };

    function update() {
      if (visible && !document.hidden && !motion.matches) {
        if (!image.src) image.src = portrait.src;
        load();
      }
      sync();
    }

    function handleContextLoss(event: Event) {
      event.preventDefault();
      stop();
      release?.();
      release = undefined;
      startRendering = undefined;
      setReady(false);
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(host);
    image.onload = update;
    surface.addEventListener("webglcontextlost", handleContextLoss);
    surface.addEventListener("webglcontextrestored", update);
    motion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);

    return () => {
      disposed = true;
      stop();
      observer.disconnect();
      release?.();
      image.onload = null;
      surface.removeEventListener("webglcontextlost", handleContextLoss);
      surface.removeEventListener("webglcontextrestored", update);
      motion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return (
    <figure ref={figure} className={styles.portrait} data-ready={ready || undefined}>
      <Image
        src={poster}
        alt="Portrait of Apil Thapa composed of particles"
        className={styles.poster}
        fill
        unoptimized
        preload
      />
      <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
      <PortraitTechNodes />
    </figure>
  );
}
