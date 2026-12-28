import { test } from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { buildWorld } from "../world.js";
import { places, locations, roomAt } from "../toys.js";
import {
  free,
  ground,
  walkStep,
  climbTarget,
  climbStep,
  driveStep,
  parkingSpot,
  distance,
  orbit,
  CAR_RADIUS,
  RADIUS,
} from "../physics.js";

// Build the real apartment geometry without requiring a GPU in node.
function model() {
  const gradient = { addColorStop() {} };
  const pen = {
    createRadialGradient: () => gradient,
    createLinearGradient: () => gradient,
    fillRect() {},
    beginPath() {},
    arc() {},
    fill() {},
    moveTo() {},
    lineTo() {},
  };
  globalThis.document = { createElement: () => ({ getContext: () => pen }) };
  try {
    return buildWorld();
  } finally {
    delete globalThis.document;
  }
}
const room = model();
const boxes = room.obstacles;
const dt = 1 / 120;
const actor = (x, z, y = 0) => ({ x, y, z, grounded: true, vy: 0 });

test("the ceiling covers every indoor room and leaves the balcony open", () => {
  room.ceiling.updateWorldMatrix(true, true);
  const ray = new Raycaster(new Vector3(), new Vector3(0, 1, 0));
  for (const [name, [x, z]] of Object.entries(places)) {
    ray.ray.origin.set(x, 1, z);
    const covered = ray.intersectObject(room.ceiling).length > 0;
    assert.equal(covered, name !== "Balcony", name);
    assert.equal(free(boxes, x, z, 2.64), !covered, name);
  }
});

test("a zoomed-out camera above the bookshelf stays below the ceiling", () => {
  const eye = orbit(boxes, { x: 3.41, y: 1.84, z: 3.88 }, 0, 1.32, 1.5);
  assert.ok(eye.y > 2.4 && eye.y < 2.64);
});

function move(p, x, z, seconds) {
  for (let i = 0; i < Math.round(seconds / dt); i++) {
    walkStep(p, boxes, x * dt, z * dt, dt);
    assert.ok(free(boxes, p.x, p.z, p.y), "collision at " + JSON.stringify(p));
  }
}

test("the old hall pillar and the space between the TV stand and entrance are clear", () => {
  for (const [x, z] of [
    [1.59, 4.48],
    [0.58, 6.56],
    [0.82, 6.43],
  ])
    assert.ok(free(boxes, x, z, 0, CAR_RADIUS));
  const tv = boxes.find((b) => b.name === "TV stand");
  assert.ok(6.71 - tv.front > 0.29);
  assert.ok(0.75 - tv.right > 0.29);
});

test("jumping from the floor to the bed lets the player cross the quilt, throw and pillow", () => {
  const p = actor(2.103, 2.33);
  p.vy = 2.03;
  p.grounded = false;
  move(p, 0.548, 0, 0.56);
  assert.equal(p.y, 0.19);
  move(p, 0.548, 0, 0.69);
  assert.equal(p.y, 0.363);
  move(p, 0.548, 0, 0.99);
  assert.equal(p.y, 0.334);
  move(p, 0.548, 0, 1.08);
  assert.equal(p.y, 0.349);
  assert.ok(p.grounded);
  move(p, -0.68, 0, 3.1);
  assert.equal(p.y, 0);
});

test("bedroom camera keeps clear of bedding and wall at each height", () => {
  for (const [x, z, y] of [
    [2.104, 2.16, 0],
    [2.394, 2.025, 0.19],
    [2.81, 2.19, 0.363],
    [3.35, 2.415, 0.334],
    [4.11, 1.73, 0.349],
  ]) {
    const target = { x, z, y: y + 0.089 };
    for (let i = 0; i < 24; i++) {
      const eye = orbit(boxes, target, (i * Math.PI) / 12, 0.19, 0.446);
      assert.ok(eye.reach > 0.19, JSON.stringify({ eye, target }));
      assert.ok(free(boxes, eye.x, eye.z, eye.y, 0.003, 0.003));
    }
  }
});

const climbs = [
  ["Bed", 2.1, 2.25, 0.19],
  ["Coffee table", 2.41, 5.2, 0.39],
  ["Sofa", 3.26, 5.12, 0.473],
  ["Bookshelf", 3.12, 4.09, 1.39, 0],
  ["Counter", 0.72, 4.104, 0.92, Math.PI / 2],
  ["Desk", 3.53, 0.295, 0.764],
  ["Washer", 3.43, -0.431, 0.906],
  ["Chair", 3.38, 0.99, 0.493, 0],
  ["TV stand", 0.54, 5.84, 0.627, Math.PI / 2],
  ["Fridge", 0.71, 4.77, 1.24, Math.PI / 2],
  ["Shoe rack", 2.214, 6.226, 0.882, Math.PI],
];
for (const [name, x, z, expected, yaw = -Math.PI / 2] of climbs) {
  test("climbs " + name + " from the floor onto a solid landing", () => {
    const p = actor(x, z);
    assert.ok(free(boxes, x, z, 0));
    const climb = climbTarget(p, boxes, yaw);
    assert.equal(climb?.name, name);
    for (let i = 0; i < 300; i++) {
      const done = climbStep(p, climb, dt);
      assert.ok(free(boxes, p.x, p.z, p.y), "clipped during climb " + JSON.stringify(p));
      if (done) break;
    }
    assert.ok(p.grounded);
    assert.ok(Math.abs(p.y - expected) < 0.001);
    move(p, 0, 0, 0.2);
    assert.equal(ground(boxes, p.x, p.z, p.y), p.y);
  });
}

test("all stars stand on unobstructed surfaces and every travel point is open", () => {
  assert.equal(locations.length, 12);
  for (const [x, z, y] of locations) {
    const floor = ground(boxes, x, z, y);
    assert.ok(free(boxes, x, z, floor), "blocked pickup " + [x, z, y]);
    assert.ok(Math.abs(floor - y) < 0.011);
  }
  for (const [area, [x, z]] of Object.entries(places)) {
    assert.equal(roomAt({ x, z }), area);
    assert.ok(free(boxes, x, z, 0));
  }
});
test("the toy car can pass under the coffee table, brake, reverse and turn", () => {
  const car = { x: 2.226, z: 5.17, yaw: Math.PI / 2, speed: 0 };
  const drive = (throttle, steer, brake, steps) => {
    for (let i = 0; i < steps; i++) {
      driveStep(car, boxes, throttle, steer, brake, dt);
      assert.ok(free(boxes, car.x, car.z, 0, CAR_RADIUS, 0.119));
    }
  };
  drive(1, 0, false, 75);
  assert.ok(car.x > 2.8);
  drive(0, 0, true, 36);
  assert.equal(car.speed, 0);
  drive(-1, 0, false, 80);
  assert.ok(car.x < 2.68);
  drive(1, 1, false, 80);
  assert.notEqual(car.yaw, Math.PI / 2);
});
test("a car cannot drive into the bed and the driver can safely step out", () => {
  const car = { x: 1.94, z: 2.1, yaw: Math.PI / 2, speed: 0 };
  for (let i = 0; i < 110; i++) driveStep(car, boxes, 1, 0, false, dt);
  assert.ok(car.x < 2.17);
  const exit = parkingSpot(car, boxes, RADIUS, [car]);
  assert.ok(exit && free(boxes, exit.x, exit.z, 0));
  assert.ok(distance(car, exit) > CAR_RADIUS + RADIUS);
});

test("jumping under the table leaves room for a side-on camera", () => {
  const target = { x: 2.82, z: 5.174, y: 0.28 };
  const eye = orbit(boxes, target, -Math.PI / 2, 0.25, 0.446);
  assert.ok(eye.reach > 0.32);
  assert.ok(eye.y < 0.305);
});
