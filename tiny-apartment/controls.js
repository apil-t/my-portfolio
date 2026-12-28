import {
  createIcons,
  Volume2,
  VolumeX,
  Star,
  Pause,
  Map as MapIcon,
  MapPin,
  Play,
  Mouse,
  ArrowBigUp,
  ArrowLeft,
  Octagon,
} from "lucide";
import { clamp } from "./physics.js";

export const byId = (id) => document.getElementById(id);
export function icons() {
  createIcons({
    icons: {
      Volume2,
      VolumeX,
      Star,
      Pause,
      Map: MapIcon,
      MapPin,
      Play,
      Mouse,
      ArrowBigUp,
      ArrowLeft,
      Octagon,
    },
  });
}

export function hints(driving) {
  byId("help").innerHTML = driving
    ? '<span><kbd>WASD</kbd> Drive</span><span><kbd>Space</kbd> Brake</span><span><i data-lucide="mouse"></i> Drag to look</span><span><kbd>E</kbd> Exit</span>'
    : '<span><kbd>WASD</kbd> Move</span><span><kbd>Space</kbd> Jump</span><span><i data-lucide="mouse"></i> Drag to look</span><span><kbd>Shift</kbd> Run</span>';
  byId("jump").innerHTML = driving
    ? '<i data-lucide="octagon"></i> Brake'
    : '<i data-lucide="arrow-big-up" fill="currentColor"></i> Jump';
  icons();
}

export function input(actions) {
  const held = new Set();
  let stick = null,
    drag = null,
    x = 0,
    z = 0,
    brake = false;
  const canvas = byId("view"),
    base = byId("stick"),
    thumb = byId("thumb");
  const clear = () => {
    held.clear();
    drag = stick = null;
    x = z = 0;
    brake = false;
    thumb.style.transform = "";
  };
  window.addEventListener("blur", () => {
    clear();
    actions.blur();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clear();
      actions.blur();
    }
  });
  window.addEventListener("keydown", (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const code = event.code;
    if (code === "Space" && document.activeElement?.tagName === "BUTTON") return;
    if (code === "Space" || code.startsWith("Arrow")) event.preventDefault();
    if (event.repeat) return;
    held.add(code);
    actions.key(code);
  });
  window.addEventListener("keyup", (event) => held.delete(event.code));
  canvas.addEventListener("pointerdown", (e) => {
    if (drag) return;
    canvas.focus({ preventScroll: true });
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
  });
  canvas.addEventListener("pointermove", (e) => {
    if (drag?.id !== e.pointerId) return;
    actions.look(e.clientX - drag.x, e.clientY - drag.y);
    drag.x = e.clientX;
    drag.y = e.clientY;
  });
  canvas.addEventListener("lostpointercapture", () => {
    drag = null;
  });
  canvas.addEventListener(
    "wheel",
    (e) => {
      actions.zoom(e.deltaY);
      e.preventDefault();
    },
    { passive: false },
  );
  const updateStick = (e) => {
    if (e.pointerId !== stick) return;
    const rect = base.getBoundingClientRect();
    const dx = e.clientX - rect.left - rect.width / 2,
      dz = rect.top + rect.height / 2 - e.clientY;
    const r = Math.max(40, Math.hypot(dx, dz));
    x = dx / r;
    z = dz / r;
    thumb.style.transform = "translate(" + x * 36 + "px," + -z * 36 + "px)";
  };
  base.onpointerdown = (e) => {
    stick = e.pointerId;
    base.setPointerCapture(stick);
    updateStick(e);
  };
  base.onpointermove = updateStick;
  base.onlostpointercapture = () => {
    x = z = 0;
    stick = null;
    thumb.style.transform = "";
  };
  const jump = byId("jump");
  jump.onpointerdown = (e) => {
    brake = true;
    jump.setPointerCapture(e.pointerId);
    actions.key("Space");
  };
  jump.onlostpointercapture = () => {
    brake = false;
  };
  for (const el of document.querySelectorAll("button"))
    el.addEventListener("pointerdown", (e) => e.preventDefault());
  const pressed = (a, b) => Number(held.has(a) || held.has(b));
  return {
    clear,
    get dragging() {
      return Boolean(drag);
    },
    read() {
      const right = clamp(x + pressed("KeyD", "ArrowRight") - pressed("KeyA", "ArrowLeft"), -1, 1);
      const up = clamp(z + pressed("KeyW", "ArrowUp") - pressed("KeyS", "ArrowDown"), -1, 1);
      const sprint = pressed("ShiftLeft", "ShiftRight") || Math.hypot(x, z) > 0.87;
      return { right, up, sprint, brake: brake || held.has("Space") };
    },
  };
}

// Short synthesized effects. Sound starts only on the first gesture.
export function audio() {
  let ctx,
    engine,
    gain,
    on = true;
  function start() {
    if (!window.AudioContext || !on) return;
    if (!ctx) {
      ctx = new AudioContext();
      engine = ctx.createOscillator();
      gain = ctx.createGain();
      engine.type = "triangle";
      gain.gain.value = 0;
      engine.connect(gain).connect(ctx.destination);
      engine.start();
    }
    if (ctx.state === "suspended") ctx.resume();
  }
  window.addEventListener("pointerdown", start, { once: true });
  window.addEventListener("keydown", start, { once: true });
  function fx(from, to, time = 0.16, level = 0.07) {
    if (!on || !ctx) return;
    const o = ctx.createOscillator(),
      g = ctx.createGain(),
      t = ctx.currentTime;
    o.type = "triangle";
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + time);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(level, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + time);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + time);
  }
  function motor(speed) {
    if (!ctx) return;
    const t = ctx.currentTime;
    gain.gain.setTargetAtTime(on && speed !== null ? 0.028 : 0, t, 0.04);
    engine.frequency.setTargetAtTime(55 + Math.abs(speed) * 78, t, 0.052);
  }
  byId("sound").onclick = () => {
    on = !on;
    start();
    motor(null);
    fx(220, 550);
    byId("sound").setAttribute("aria-pressed", String(on));
    byId("sound").innerHTML = on ? '<i data-lucide="volume-2"></i>' : '<i data-lucide="volume-x"></i>';
    icons();
  };
  return { fx, motor };
}
