import * as T from "three";
import { ground } from "./physics.js";

const ink = 0x1a2237,
  ivory = 0xfff7d4;

export function racer(room, name, x, z, yaw, color, stripe) {
  const { scene, group, block, cylinder, oval, shadow } = room;
  const root = group(scene, x, 0, z, yaw);
  const paint = new T.MeshStandardMaterial({ color, roughness: 0.27, metalness: 0.14 });
  const chassis = group(root);
  block(chassis, 0, 0.027, 0, 0.102, 0.023, 0.201, ink, 0.009);
  block(chassis, 0, 0.045, 0, 0.113, 0.036, 0.202, paint, 0.014);
  block(chassis, 0, 0.032, 0.095, 0.117, 0.02, 0.023, paint, 0.008);
  block(chassis, 0, 0.063, -0.011, 0.085, 0.006, 0.084, ink, 0.003);
  block(chassis, 0, 0.074, -0.046, 0.064, 0.029, 0.018, ink, 0.008);
  block(chassis, 0, 0.081, -0.091, 0.125, 0.009, 0.026, stripe, 0.004);
  const wheels = [];
  for (const side of [-1, 1]) {
    block(chassis, side * 0.035, 0.068, -0.089, 0.007, 0.027, 0.009, ink, 0.002);
    block(chassis, side * 0.045, 0.062, -0.009, 0.023, 0.017, 0.076, paint, 0.008);
    block(chassis, side * 0.017, 0.063, 0.065, 0.013, 0.002, 0.063, stripe);
    block(chassis, side * 0.017, 0.05, 0.101, 0.013, 0.024, 0.002, stripe);
    block(chassis, side * 0.039, 0.046, 0.1, 0.026, 0.014, 0.006, ivory, 0.003);
    block(chassis, side * 0.04, 0.047, -0.101, 0.023, 0.011, 0.004, 0xff4728, 0.002);
    oval(chassis, side * 0.055, 0.048, -0.003, 0.004, 0.016, 0.016, ivory);
    block(chassis, side * 0.059, 0.048, -0.003, 0.002, 0.019, 0.006, ink);
    for (const end of [-1, 1]) {
      const wheel = group(root, side * 0.054, 0.024, end * 0.061);
      cylinder(wheel, 0, 0, 0, 0.024, 0.024, 0x1e1c29).rotation.z = Math.PI / 2;
      cylinder(wheel, side * 0.012, 0, 0, 0.016, 0.003, ivory).rotation.z = Math.PI / 2;
      cylinder(wheel, side * 0.014, 0, 0, 0.011, 0.003, ink).rotation.z = Math.PI / 2;
      for (let n = 0; n < 3; n++)
        block(wheel, side * 0.016, 0, 0, 0.002, 0.023, 0.003, stripe).rotation.x = (n * Math.PI) / 3;
      wheels.push(wheel);
    }
  }
  block(chassis, 0, 0.077, 0.029, 0.078, 0.035, 0.008, 0x5384a0, 0.003).rotation.x = -0.42;
  block(chassis, 0, 0.093, 0.022, 0.079, 0.004, 0.008, ink, 0.002);
  root.traverse((c) => {
    c.castShadow = false;
  });
  const shade = shadow(x, z, 0.246, 0.338);
  return { name, x, z, yaw, speed: 0, root, shade, chassis, wheels };
}

export const places = {
  Hall: [1.78, 5.5, -1.07],
  Bedroom: [2.103, 2.16, -1.567],
  Kitchen: [1.14, 3.6, 0.98],
  Balcony: [2.33, -0.404, -1.23],
  Washroom: [1.258, 0.961, 1.12],
};

export function roomAt({ x, z }) {
  if (z < 0) return "Balcony";
  if (x < 1.68 && z < 1.56) return "Washroom";
  if (x < 1.68 && z < 4.38) return "Kitchen";
  if (z < 3.66) return "Bedroom";
  return "Hall";
}

// The third coordinate is the highest surface on which a star may land.
export const locations = [
  [2.06, 5.048, 0],
  [2.751, 5.21, 0.39],
  [3.59, 5.128, 0.48],
  [1.008, 6.258, 0],
  [1.03, 2.685, 0],
  [0.318, 4.104, 0.92],
  [2.45, 3.102, 0],
  [3.216, 1.964, 0.34],
  [3.862, 0.295, 0.77],
  [0.591, 0.971, 0],
  [2.402, -0.816, 0],
  [3.778, -0.431, 0.91],
];

export function makeStars(room) {
  const { scene, group, mesh, oval, shadow, maskTexture, obstacles } = room;
  const shape = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const angle = Math.PI / 2 + (i * Math.PI) / 5,
      r = i % 2 ? 0.0165 : 0.032;
    shape[i ? "lineTo" : "moveTo"](r * Math.cos(angle), r * Math.sin(angle));
  }
  shape.closePath();
  const geometry = new T.ExtrudeGeometry(shape, {
    depth: 0.006,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 3,
  });
  const material = new T.MeshStandardMaterial({
    color: 0xffd52a,
    roughness: 0.22,
    emissive: 0xff9e05,
    emissiveIntensity: 0.55,
  });
  const halo = new T.SpriteMaterial({
    map: maskTexture,
    color: 0xffb300,
    opacity: 0.53,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  return locations.map(([x, z, y], id) => {
    const floor = ground(obstacles, x, z, y);
    const root = group(scene, x, floor + 0.08, z);
    const token = group(root);
    mesh(token, geometry, material, 0, 0, -0.003);
    for (const side of [-1, 1]) {
      for (const sign of [-1, 1])
        oval(token, sign * 0.006, 0.001, side * 0.006, 0.0018, 0.0036, 0.001, 0x602912);
    }
    const glow = new T.Sprite(halo);
    glow.scale.set(0.182, 0.182, 1);
    root.add(glow);
    root.traverse((obj) => {
      obj.castShadow = false;
    });
    const shade = shadow(x, z, 0.082, 0.07, floor + 0.003);
    return { id, x, z, y: floor, root, token, shade, area: roomAt({ x, z }) };
  });
}

export function football(room) {
  const group = room.group(room.scene, 3.117, 0.057, 6.152);
  const geom = new T.IcosahedronGeometry(0.057, 1);
  const ball = room.mesh(group, geom, ivory, 0, 0, 0);
  const corners = new T.IcosahedronGeometry(1).getAttribute("position");
  const cap = new T.CircleGeometry(0.015, 5);
  const placed = new Set();
  for (let i = 0; i < corners.count; i++) {
    const v = new T.Vector3().fromBufferAttribute(corners, i);
    const key = v.toArray().join(",");
    if (placed.has(key)) continue;
    placed.add(key);
    const patch = room.mesh(group, cap, ink, 0, 0, 0);
    patch.position.copy(v).multiplyScalar(0.056);
    patch.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), v);
  }
  ball.material = ball.material.clone();
  ball.material.flatShading = true;
  group.traverse((p) => (p.castShadow = false));
  return { root: group, shade: room.shadow(3.117, 6.152, 0.182, 0.152), vx: 0, vz: 0, vy: 0 };
}
