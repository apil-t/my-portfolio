export const BODY = 0.103;
export const RADIUS = 0.022;
export const CAR_RADIUS = 0.119;
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const mix = (a, b, s) => a + (b - a) * s;
export const smooth = (t) => t * t * (3 - 2 * t);
export const turn = (a, b, s) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * s;
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export function solid(x, z, w, d, top = 4, bottom = 0, name = "", soft = false) {
  return { left: x - w / 2, right: x + w / 2, back: z - d / 2, front: z + d / 2, top, bottom, name, soft };
}

function overlaps(box, x, z, r) {
  return x > box.left - r && x < box.right + r && z > box.back - r && z < box.front + r;
}
function outside(x, z, r) {
  return x < r || x > 4.2 - r || z < -0.99 + r || z > 6.72 - r || (z < 0 && x < 1.74 + r);
}

export function ground(boxes, x, z, y, r = RADIUS) {
  let base = 0;
  for (const box of boxes) {
    if (box.top <= y + 0.001 && box.top > base && overlaps(box, x, z, r)) base = box.top;
  }
  return base;
}

export function free(boxes, x, z, y, r = RADIUS, height = BODY) {
  if (outside(x, z, r)) return false;
  return !boxes.some((b) => b.top > y + 0.001 && b.bottom < y + height - 0.0001 && overlaps(b, x, z, r));
}

function stepTo(actor, boxes, x, z) {
  let nextY = actor.y;
  for (const b of boxes) {
    if (!overlaps(b, x, z, RADIUS) || b.top <= nextY + 0.0001 || b.bottom >= actor.y + BODY) continue;
    // The duvet, rolled edge and pillows rise above the mattress.
    const allowance = b.soft && actor.y >= 0.188 ? 0.164 : 0.043;
    if (b.top - actor.y > allowance || actor.vy > 0) return;
    nextY = b.top;
  }
  if (free(boxes, x, z, nextY)) Object.assign(actor, { x, z, y: nextY });
}

export function walkStep(actor, boxes, dx, dz, dt) {
  if (dx) stepTo(actor, boxes, actor.x + dx, actor.z);
  if (dz) stepTo(actor, boxes, actor.x, actor.z + dz);
  const floor = ground(boxes, actor.x, actor.z, actor.y);
  actor.vy -= 7.8 * dt;
  let next = actor.y + actor.vy * dt;
  if (actor.vy > 0) {
    for (const b of boxes) {
      if (!overlaps(b, actor.x, actor.z, RADIUS) || b.bottom < actor.y + BODY - 0.0001) continue;
      if (next + BODY > b.bottom) {
        next = b.bottom - BODY;
        actor.vy = 0;
      }
    }
  }
  if (next <= floor) {
    actor.vy = 0;
    next = floor;
  }
  actor.y = next;
  actor.grounded = next === floor;
}

export function climbTarget(actor, boxes, viewYaw) {
  if (!actor.grounded) return null;
  let best = null;
  for (const b of boxes) {
    const rise = b.top - actor.y;
    if (!b.name || rise < 0.045 || rise > 1.52) continue;
    // Pick a reachable face, then check both the vertical path and the landing.
    const x = clamp(actor.x, b.left + 0.041, b.right - 0.041);
    const z = clamp(actor.z, b.back + 0.041, b.front - 0.041);
    const faces = [
      [b.left - 0.03, z, 1, 0],
      [b.right + 0.03, z, -1, 0],
      [x, b.back - 0.03, 0, 1],
      [x, b.front + 0.03, 0, -1],
    ];
    for (const [sx, sz, nx, nz] of faces) {
      const gap = Math.hypot(actor.x - sx, actor.z - sz);
      if (gap > 0.215 || (actor.x - sx) * nx + (actor.z - sz) * nz > 0.042) continue;
      const facing = viewYaw === undefined ? 0 : -Math.sin(viewYaw) * nx - Math.cos(viewYaw) * nz;
      const score = gap + 0.02 * rise - 0.05 * facing;
      if (best && best.score <= score) continue;
      if (!free(boxes, sx, sz, actor.y, RADIUS, rise + BODY + 0.025)) continue;
      // Do not let a diagonal approach pull the character through an adjacent wall.
      if (![0.25, 0.5, 0.75].every((f) => free(boxes, mix(actor.x, sx, f), mix(actor.z, sz, f), actor.y)))
        continue;
      for (const offset of [0.102, 0.154, 0.213]) {
        const end = { x: sx + nx * offset, z: sz + nz * offset, y: b.top };
        if (!overlaps(b, end.x, end.z, -RADIUS)) continue;
        // A box, pillow or book may cover the whole landing strip.
        for (const item of boxes) {
          if (
            item.name &&
            item.bottom <= end.y + 0.001 &&
            item.top > end.y &&
            item.top <= b.top + 0.28 &&
            overlaps(item, end.x, end.z, RADIUS)
          )
            end.y = item.top;
        }
        if (end.y - actor.y > 1.52 || !free(boxes, sx, sz, actor.y, RADIUS, end.y - actor.y + BODY + 0.025))
          continue;
        if (
          ![0.25, 0.5, 0.75, 1].every((f) => free(boxes, sx + nx * offset * f, sz + nz * offset * f, end.y))
        )
          continue;
        best = {
          name: b.name,
          start: { x: actor.x, y: actor.y, z: actor.z },
          sx,
          sz,
          end,
          score,
          heading: Math.atan2(nx, nz),
          elapsed: 0,
          duration: 0.4 + rise * 0.91,
        };
        break;
      }
    }
  }
  return best;
}

export function climbStep(actor, climb, dt) {
  climb.elapsed += dt;
  const t = Math.min(1, climb.elapsed / climb.duration);
  const approach = smooth(Math.min(1, t / 0.2));
  const mantle = smooth(clamp((t - 0.8) / 0.2, 0, 1));
  actor.x = mix(mix(climb.start.x, climb.sx, approach), climb.end.x, mantle);
  actor.z = mix(mix(climb.start.z, climb.sz, approach), climb.end.z, mantle);
  actor.y =
    mix(climb.start.y, climb.end.y, smooth(clamp((t - 0.2) / 0.6, 0, 1))) + 0.024 * Math.sin(pi * mantle);
  actor.vy = 0;
  actor.grounded = t >= 1;
  return actor.grounded;
}
const pi = Math.PI;

export function driveStep(car, boxes, throttle, steer, brake, dt) {
  const target = brake ? 0 : throttle > 0 ? 1.58 * throttle : throttle * 0.85;
  const acceleration = brake ? 8 : throttle ? 3.4 : 2.15;
  car.speed += clamp(target - car.speed, -acceleration * dt, acceleration * dt);
  const heading = steer * (car.speed < -0.02 ? -1 : 1);
  car.yaw -= heading * dt * (2.65 + 0.48 * Math.min(Math.abs(car.speed), 1));
  const dx = Math.sin(car.yaw) * car.speed * dt;
  const dz = Math.cos(car.yaw) * car.speed * dt;
  const before = { x: car.x, z: car.z };
  if (free(boxes, car.x + dx, car.z, 0, CAR_RADIUS, 0.119)) car.x += dx;
  if (free(boxes, car.x, car.z + dz, 0, CAR_RADIUS, 0.119)) car.z += dz;
  const travel = distance(before, car);
  if (travel < Math.abs(car.speed * dt) * 0.44) car.speed *= 0.35;
  return travel;
}

export function parkingSpot(origin, boxes, r, other, heading = 0) {
  for (let ring = 0.207; ring <= 1.9; ring += 0.07) {
    for (let i = 0; i < 24; i++) {
      const angle = heading + ((i % 2 ? -1 : 1) * Math.ceil(i / 2) * pi) / 12;
      const point = { x: origin.x + ring * Math.sin(angle), z: origin.z + ring * Math.cos(angle) };
      if (
        free(boxes, point.x, point.z, 0, r, 0.14) &&
        other.every((car) => distance(car, point) > r + CAR_RADIUS)
      )
        return point;
    }
  }
  return null;
}

// Keep the whole figure in shot by pivoting up when the camera arm meets a wall.
export function orbit(boxes, target, yaw, pitch, arm) {
  const sx = Math.sin(yaw),
    sz = Math.cos(yaw);
  // A jump under a desk can put the ceiling just above the player's hair.
  // In that case place the camera beside the face instead of above it.
  const lowCeiling = boxes.some(
    (b) => b.bottom > target.y && b.bottom - target.y < 0.104 && overlaps(b, target.x, target.z, 0.024),
  );
  if (lowCeiling) pitch = Math.min(pitch, -0.09);
  let best = null;
  for (let a = pitch; a < 1.69; a += 0.125) {
    const tilt = Math.min(a, 1.54);
    const dx = sx * Math.cos(tilt),
      dz = sz * Math.cos(tilt),
      dy = Math.sin(tilt);
    let reach = arm;
    for (let d = 0.018; d <= arm; d += 0.013) {
      const x = target.x + d * dx,
        y = target.y + d * dy,
        z = target.z + d * dz;
      if (
        y < 0.018 ||
        outside(x, z, 0.008) ||
        boxes.some((b) => y > b.bottom - 0.015 && y < b.top + 0.008 && overlaps(b, x, z, 0.012))
      ) {
        reach = Math.max(0.012, d - 0.014);
        break;
      }
    }
    // Near a wall a modest zoom preserves a better view than a sudden overhead shot.
    const score = Math.min(reach, 0.39) / (1 + 0.51 * (tilt - pitch));
    if (!best || best.score < score)
      best = { x: target.x + dx * reach, y: target.y + dy * reach, z: target.z + dz * reach, score, reach };
    if (reach >= Math.min(arm, 0.37) || tilt === 1.54) break;
  }
  return best;
}
