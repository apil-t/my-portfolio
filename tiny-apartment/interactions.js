import { free, distance, mix } from "./physics.js";

export function appliances(room, ball, audio) {
  const {
    obstacles,
    drawer,
    shower,
    tap,
    monitor,
    tv,
    spin,
    lamp,
    lampshade,
    acoustic,
    washerDisplay,
    surface,
  } = room;
  tv.visible = monitor.visible = tap.visible = shower.visible = false;
  let open = false,
    washing = false,
    vibration = 0;
  const toggles = [
    [0.22, 5.8, 0.92, 0.78, "TV", tv, [1.46, 0.76, 5.58]],
    [3.97, 0.78, 1, 0.89, "monitor", monitor, [3.15, 1.08, 0.636]],
    [0.354, 0.52, 0.38, 0.61, "shower", shower, [1.33, 0.743, 1.19]],
    [0.304, 3.656, 1, 0.65, "tap", tap, [0.817, 1.32, 3.48]],
  ].map(([x, z, y, r, name, object, view]) => ({
    x,
    z,
    y,
    r,
    view,
    label: () => (object.visible ? "Turn off " : "Turn on ") + name,
    act() {
      object.visible = !object.visible;
      return name + (object.visible ? " on" : " off");
    },
  }));
  toggles.push(
    {
      x: 0.665,
      z: 3.214,
      y: 0.44,
      r: 0.5,
      view: [1.331, 0.81, 3.46],
      label: () => (open ? "Close drawer" : "Open drawer"),
      act() {
        open = !open;
        return open ? "Drawer open" : "Drawer closed";
      },
    },
    {
      x: 3.49,
      z: -0.54,
      y: 0.4,
      r: 0.62,
      view: [2.61, 0.57, -0.39],
      label: () => (washing ? "Stop washer" : "Start washer"),
      act() {
        washing = !washing;
        washerDisplay.material = surface(washing ? 0x43fcd2 : 0x192437);
        return washing ? "Spin cycle on" : "Spin cycle off";
      },
    },
    {
      x: 2.35,
      z: 6.42,
      y: 1.1,
      r: 0.58,
      view: [2.39, 0.82, 5.72],
      label: () => (lamp.intensity ? "Turn off lamp" : "Turn on lamp"),
      act() {
        lamp.intensity = lamp.intensity ? 0 : 1.48;
        lampshade.emissiveIntensity = lamp.intensity;
        return lamp.intensity ? "Lamp on" : "Lamp off";
      },
    },
    {
      x: 3.77,
      z: 6.39,
      y: 0.34,
      r: 0.53,
      view: [2.985, 0.436, 5.94],
      label: () => "Strum guitar",
      act() {
        vibration = 1;
        audio.fx(173, 160, 0.9, 0.12);
        return "Guitar";
      },
    },
  );
  function nearby(p) {
    if (p.y < 0.16 && distance(ball.root.position, p) < 0.265)
      return {
        label: () => "Kick ball",
        act() {
          const v = ball.root.position,
            dir = Math.atan2(v.x - p.x, v.z - p.z);
          ball.vx = Math.sin(dir) * 1.83;
          ball.vz = Math.cos(dir) * 1.83;
          ball.vy = 1.32;
          audio.fx(129, 40, 0.17, 0.2);
          return "Kick!";
        },
      };
    let best,
      score = Infinity;
    for (const item of toggles) {
      const d = distance(item, p);
      if (d > item.r || d > score || p.y > item.y + 0.57) continue;
      // Keep switches on their side of the partition.
      if (item.z < 0 !== p.z < 0) continue;
      if ((item.z < 1.56 && item.x < 1.68) !== (p.z < 1.56 && p.x < 1.68)) continue;
      score = d;
      best = item;
    }
    return best;
  }
  function step(dt, time) {
    drawer.position.x = mix(drawer.position.x, open ? 0.858 : 0.602, 1 - Math.exp(-12 * dt));
    if (washing) spin.rotation.z += dt * 6;
    shower.rotation.y = time * 0.68;
    tap.scale.x = tap.scale.z = 0.011 + Math.sin(time * 23) * 0.001;
    vibration = Math.max(0, vibration - dt);
    acoustic.rotation.z = Math.sin(time * 41) * 0.035 * vibration;
    const p = ball.root.position;
    ball.vy -= 7.8 * dt;
    p.y += ball.vy * dt;
    if (p.y < 0.057) {
      p.y = 0.057;
      ball.vy = ball.vy < -0.19 ? -ball.vy * 0.57 : 0;
    }
    for (const axis of ["x", "z"]) {
      const v = "v" + axis;
      if (!ball[v]) continue;
      const d = ball[v] * dt;
      p[axis] += d;
      if (!free(obstacles, p.x, p.z, 0, 0.057, 0.12)) {
        p[axis] -= d;
        ball[v] *= -0.74;
      }
      ball[v] *= Math.exp(-1.32 * dt);
      if (Math.abs(ball[v]) < 0.002) ball[v] = 0;
    }
    ball.root.rotation.x += (dt * ball.vz) / 0.057;
    ball.root.rotation.z -= (dt * ball.vx) / 0.057;
    ball.shade.position.set(p.x, 0.003, p.z);
  }
  return { nearby, step };
}
