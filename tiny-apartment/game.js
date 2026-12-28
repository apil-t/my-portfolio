import * as T from "three";
import { buildWorld } from "./world.js";
import { places, roomAt, makeStars, football, racer } from "./toys.js";
import {
  clamp,
  mix,
  turn,
  distance,
  ground,
  free,
  solid,
  walkStep,
  climbStep,
  climbTarget,
  driveStep,
  parkingSpot,
  orbit,
  RADIUS,
  CAR_RADIUS,
} from "./physics.js";
import { input, hints, icons, byId as $, audio } from "./controls.js";
import { appliances } from "./interactions.js";

const canvas = $("view");
const gl =
  canvas.getContext("webgl2", { antialias: true, alpha: false }) ||
  canvas.getContext("webgl", { antialias: true, alpha: false });
if (!gl) {
  canvas.hidden = $("hud").hidden = true;
  $("error").hidden = false;
} else run();

function run() {
  const renderer = new T.WebGLRenderer({ canvas, context: gl, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const room = buildWorld();
  const { scene, obstacles, player, body, arms, legs, footprint } = room;
  const camera = new T.PerspectiveCamera(56, 1, 0.003, 26);
  const mapCamera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 45);
  const fog = scene.fog;
  const stars = makeStars(room);
  const cars = [
    racer(room, "Comet", 2.022, 5.564, 2.84, 0xf33425, 0xffe7a3),
    racer(room, "Bolt", 2.58, 4.183, -1.64, 0x2475e4, 0x9af5ee),
  ];
  // Only the player collides with parked cars. Drivers resolve car-to-car contact separately.
  const walkable = [...obstacles];
  function park() {
    walkable.length = obstacles.length;
    for (const car of cars) {
      const w = Math.abs(Math.sin(car.yaw)),
        d = Math.abs(Math.cos(car.yaw));
      walkable.push(solid(car.x, car.z, 0.119 * d + 0.2 * w, 0.119 * w + 0.2 * d, 0.09));
    }
  }
  park();
  const ball = football(room);
  const sound = audio();
  const objects = appliances(room, ball, sound);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const state = { x: 1.78, y: 0, z: 5.5, vy: 0, grounded: true };
  // Retractable climbing line. The hook stays attached until the mantle.
  const line = room.group(scene);
  const rope = room.cylinder(line, 0, 0, 0, 0.00165, 1, 0x493133);
  const hook = room.block(line, 0, 0, 0, 0.018, 0.012, 0.018, 0xff8029, 0.004);
  const grip = room.group(arms[1], 0, -0.026, 0);
  const hand = new T.Vector3(),
    axis = new T.Vector3(0, 1, 0),
    direction = new T.Vector3();
  line.traverse((obj) => (obj.castShadow = false));
  line.visible = false;
  const marker = new T.Mesh(
    new T.TorusGeometry(0.148, 0.037, 8, 36),
    new T.MeshBasicMaterial({ color: 0xf94936, depthTest: false }),
  );
  marker.rotation.x = -Math.PI / 2;
  marker.visible = false;
  marker.renderOrder = 10;
  scene.add(marker);
  const sparkles = Array.from({ length: 15 }, () => {
    const spark = new T.Mesh(new T.OctahedronGeometry(0.007), new T.MeshBasicMaterial({ color: 0xffb504 }));
    scene.add(spark);
    spark.visible = false;
    return spark;
  });
  let driving = null,
    climbing = null,
    mode = "play",
    time = 0,
    stride = 0,
    speed = 0,
    jumpGrace = 0;
  let yaw = places.Hall[2],
    pitch = 0.183,
    zoom = 0.446,
    mapYaw = -0.416;
  let driveLook = 0,
    shake = 0,
    wait = 0,
    toast = 0,
    finished = false,
    climb = null,
    action = null;
  let cameraY = 0.09,
    preview = null,
    last = 0;
  player.rotation.y = yaw;
  const stash = "pocket-flat:stars:v1";
  let collected = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(stash) || "[]");
    collected = new Set(stars.filter((s) => saved.includes(s.id)).map((s) => s.id));
  } catch {
    /* File URLs may have disabled storage. */
  }

  function progress() {
    for (const star of stars) star.root.visible = star.shade.visible = !collected.has(star.id);
    $("count").textContent = collected.size + " / " + stars.length;
    try {
      localStorage.setItem(stash, JSON.stringify([...collected]));
    } catch {
      /* in-memory play */
    }
  }
  progress();
  hints(false);
  const control = input({
    key(code) {
      if (code === "Escape" || code === "KeyP") return setMode(mode === "play" ? "pause" : "play");
      if (code === "KeyM") return setMode(mode === "map" ? "play" : "map");
      if (mode !== "play") return;
      if (code === "KeyC") ascend();
      if (code === "KeyE") interact();
      if (code === "KeyF") summon();
      if (code === "Space" && !driving && !climbing && (state.grounded || jumpGrace > 0)) {
        state.vy = 2.03;
        state.grounded = false;
        jumpGrace = 0;
        preview = null;
        sound.fx(198, 476, 0.196);
      }
    },
    look(dx, dy) {
      if (mode === "map") {
        mapYaw -= dx * 0.006;
        fitMap();
        needsPaint = true;
        return;
      }
      if (mode !== "play") return;
      preview = null;
      driveLook = 1.25;
      yaw -= dx * 0.006;
      pitch = clamp(pitch + dy * 0.005, -0.62, 1.32);
    },
    zoom(d) {
      if (mode === "play") zoom = clamp(zoom * Math.exp(d * 0.001), 0.25, 0.87);
    },
    blur() {
      if (mode === "play") setMode("pause");
    },
  });
  function say(message) {
    $("status").hidden = false;
    $("status").textContent = message;
    toast = 2.1;
  }
  $("pause").onclick = () => setMode("pause");
  $("score").onclick = () => setMode("map");
  $("location").onclick = $("map").onclick = $("travel").onclick = () => setMode("map");
  $("back").onclick = $("resume").onclick = () => setMode("play");
  $("use").onclick = interact;
  $("climb").onclick = ascend;
  $("call").onclick = () => {
    setMode("play");
    summon();
  };
  $("reset").onclick = () => {
    if ($("reset").textContent === "Reset hunt") {
      $("reset").textContent = "Confirm?";
      return;
    }
    collected.clear();
    finished = false;
    progress();
    setMode("play");
    say("Stars restored");
  };
  function setMode(next) {
    if (next === mode) return;
    control.clear();
    preview = null;
    sound.motor(null);
    if (mode === "map" || next === "map") {
      const mapping = next === "map";
      for (const { g, cut } of room.walls) g.scale.y = mapping ? cut : 1;
      room.ceiling.visible = room.uppers.visible = room.lintel.visible = room.skyline.visible = !mapping;
      scene.fog = mapping ? null : fog;
      scene.background.setHex(mapping ? 0xafd9d8 : 0xb1dcf0);
      marker.visible = mapping;
      marker.position.set(state.x, state.y + 0.16, state.z);
      for (const star of stars) star.root.scale.setScalar(mapping ? 4 : 1);
      renderer.shadowMap.needsUpdate = true;
      if (mapping) {
        $("rooms").replaceChildren();
        for (const name of Object.keys(places)) {
          const items = stars.filter((s) => s.area === name);
          const btn = document.createElement("button");
          if (name === roomAt(state)) btn.className = "current";
          btn.innerHTML =
            name +
            ' <span><i data-lucide="star" class="star"></i>' +
            items.filter((s) => collected.has(s.id)).length +
            "/" +
            items.length +
            "</span>";
          btn.onclick = () => travel(name);
          $("rooms").append(btn);
        }
        icons();
        fitMap();
      }
    }
    needsPaint = true;
    mode = next;
    $("hud").hidden = next !== "play";
    $("atlas").hidden = next !== "map";
    $("modal").hidden = next !== "pause";
    if (next === "pause") {
      const won = collected.size === stars.length;
      $("heading").textContent = won ? "All stars found!" : "Pocket Flat";
      $("goal").textContent = won
        ? "You found all " + stars.length + " stars. Keep exploring or reset the hunt."
        : "Find the " +
          stars.length +
          " gold stars hidden around Apil’s apartment. Look up on the furniture, too!";
      $("reset").textContent = "Reset hunt";
      $("call").disabled = Boolean(driving || climbing);
      $("resume").focus({ preventScroll: true });
    } else if (next === "play") canvas.focus({ preventScroll: true });
    else $("back").focus({ preventScroll: true });
  }
  function travel(name) {
    const [x, z, angle] = places[name];
    const destination = cars.some((c) => distance(c, { x, z }) < 0.15)
      ? parkingSpot({ x, z }, obstacles, RADIUS, cars)
      : { x, z };
    if (!destination) return;
    if (driving) leaveCar(destination);
    Object.assign(state, destination, { y: 0, vy: 0, grounded: true });
    climbing = preview = null;
    yaw = player.rotation.y = angle;
    pitch = 0.209;
    cameraY = 0.09;
    setMode("play");
    say(name);
  }
  function enter(car) {
    driving = car;
    preview = null;
    pitch = 0.305;
    yaw = car.yaw + Math.PI;
    driveLook = 0;
    Object.assign(state, { x: car.x, z: car.z, y: 0, vy: 0, grounded: true });
    hints(true);
    sound.fx(88, 187, 0.27);
  }
  function leaveCar(destination) {
    driving.speed = 0;
    driving = null;
    park();
    Object.assign(state, destination, { y: 0, vy: 0, grounded: true });
    pitch = 0.246;
    player.rotation.y = yaw;
    hints(false);
    sound.motor(null);
  }
  function summon() {
    if (climbing || driving) return;
    if (state.y > 0.05 || !state.grounded) return say("Call a car from the floor");
    const car = cars[0];
    const spot = parkingSpot(state, obstacles, CAR_RADIUS, [cars[1]], yaw - Math.PI + 0.32);
    if (!spot) return say("Find more space to park");
    Object.assign(car, spot, { yaw: yaw + Math.PI, speed: 0 });
    park();
    sound.fx(398, 340);
    say("Comet is here");
  }
  function interact() {
    if (mode !== "play" || climbing) return;
    if (driving) {
      const exit = parkingSpot(state, obstacles, RADIUS, cars, driving.yaw + Math.PI / 2);
      if (exit) leaveCar(exit);
      else say("Move into an open space to exit");
    } else if (action?.car) enter(action.car);
    else if (action) {
      const message = action.act();
      if (action.view) {
        sound.fx(258, 101, 0.138);
        // Give tall objects a moment in frame even from floor level.
        preview = { target: action, timer: 2.1 };
      }
      say(message);
    }
    context();
    canvas.focus({ preventScroll: true });
  }
  function ascend() {
    if (!climb || climbing || driving || mode !== "play" || !state.grounded) return;
    climbing = climb;
    climb = preview = null;
    sound.fx(115, 231, 0.184);
    context();
    canvas.focus({ preventScroll: true });
  }
  function prompt(id, label) {
    const btn = $(id);
    btn.hidden = !label;
    if (label && btn.lastElementChild.textContent !== label) btn.lastElementChild.textContent = label;
  }
  function context() {
    action = climb = null;
    if (!climbing && !driving) {
      climb = climbTarget(state, walkable, yaw);
      const car =
        state.y < 0.1 &&
        state.grounded &&
        cars
          .filter((c) => distance(c, state) < 0.34)
          .sort((a, b) => distance(a, state) - distance(b, state))[0];
      action = car ? { car, label: () => "Drive " + car.name } : objects.nearby(state);
    }
    prompt("use", driving ? "Exit " + driving.name : action?.label());
    prompt("climb", climb ? "Climb " + climb.name.toLowerCase() : "");
    const name = roomAt(state);
    if ($("place").textContent !== name) $("place").textContent = name;
  }
  function collect() {
    for (const star of stars) {
      if (
        collected.has(star.id) ||
        distance(star, state) > (driving ? 0.161 : 0.102) ||
        Math.abs(state.y - star.y) > 0.145
      )
        continue;
      collected.add(star.id);
      progress();
      sound.fx(522, 1465, 0.346, 0.13);
      shake = 0.42;
      for (const spark of sparkles) {
        spark.position.copy(star.root.position);
        spark.visible = !reduced.matches;
      }
      if (collected.size === stars.length) {
        finished = true;
        wait = 0.85;
      }
    }
  }
  function step(dt, stick) {
    time += dt;
    const { right, up, brake, sprint } = stick;
    const magnitude = Math.hypot(right, up);
    if (magnitude > 0.02) preview = null;
    objects.step(dt, time);
    if (driving) {
      const car = driving;
      const before = { x: car.x, z: car.z };
      const travel = driveStep(car, obstacles, up, right, brake, dt);
      if (cars.some((other) => other !== car && distance(other, car) < 0.21)) {
        const blocked = cars.some((other) => other !== car && distance(other, car) < distance(other, before));
        if (blocked) {
          Object.assign(car, before);
          car.speed = 0;
        }
      }
      for (const wheel of car.wheels) wheel.rotation.x += (travel * Math.sign(car.speed)) / 0.024;
      car.chassis.rotation.z = mix(car.chassis.rotation.z, right * car.speed * 0.044, dt * 9);
      state.x = car.x;
      state.z = car.z;
      if (distance(ball.root.position, car) < 0.162) {
        ball.vx = (ball.root.position.x - car.x) * 12;
        ball.vz = (ball.root.position.z - car.z) * 12;
        ball.vy = 0.68;
      }
      driveLook -= dt;
      if (!control.dragging && driveLook <= 0) yaw = turn(yaw, car.yaw + Math.PI, dt * 7);
    } else if (climbing) {
      player.rotation.y = turn(player.rotation.y, climbing.heading, dt * 23);
      stride += dt * 17;
      if (climbStep(state, climbing, dt)) climbing = null;
    } else {
      const dx = right * Math.cos(yaw) - up * Math.sin(yaw);
      const dz = -right * Math.sin(yaw) - up * Math.cos(yaw);
      const amount = ((sprint ? 0.952 : 0.548) * dt) / Math.max(magnitude, 1);
      const wasGrounded = state.grounded;
      const oldX = state.x,
        oldZ = state.z;
      if (magnitude > 0.03) player.rotation.y = turn(player.rotation.y, Math.atan2(dx, dz), dt * 19);
      walkStep(state, walkable, amount * dx, amount * dz, dt);
      jumpGrace = state.grounded ? 0.085 : Math.max(0, jumpGrace - dt);
      if (!wasGrounded && state.grounded) sound.fx(92, 48, 0.089, 0.04);
      const walked = Math.hypot(state.x - oldX, state.z - oldZ);
      speed = mix(speed, walked / dt, dt * 18);
      stride += walked * 24;
    }
    if (!climbing) collect();
  }
  function pose() {
    const running = Math.min(speed * 2, 1);
    const wave = Math.sin(stride);
    const air = !state.grounded;
    if (driving) {
      player.position.set(state.x, 0.021, state.z);
      player.rotation.y = driving.yaw;
    } else player.position.set(state.x, state.y, state.z);
    body.rotation.x = driving ? 0.07 : climbing ? 0.12 : running * 0.066;
    body.position.y = driving
      ? 0
      : climbing
        ? 0.004 * wave
        : air
          ? 0
          : 0.004 * running * Math.abs(wave) + (reduced.matches ? 0 : 0.0007 * Math.sin(time * 3));
    for (let i = 0; i < 2; i++) {
      const swing = wave * (i === 0 ? 1 : -1);
      legs[i].rotation.x = driving
        ? -1.27
        : climbing
          ? -0.16 + swing * 0.51
          : air
            ? i
              ? -0.73
              : 0.45
            : swing * 0.71 * running;
      arms[i].rotation.x = driving
        ? -1.29
        : climbing
          ? -2.28 + swing * 0.56
          : air
            ? -1.27
            : -swing * 0.68 * running;
      arms[i].rotation.z = (i ? 1 : -1) * (air && !climbing ? 0.66 : 0.143);
    }
    line.visible = Boolean(climbing && climbing.elapsed < climbing.duration * 0.82);
    if (line.visible) {
      const { sx, sz, end, heading } = climbing;
      grip.getWorldPosition(hand);
      hook.position.set(
        sx + 0.027 * Math.sin(heading) + 0.018 * Math.cos(heading),
        end.y + 0.003,
        sz + 0.027 * Math.cos(heading) - 0.018 * Math.sin(heading),
      );
      direction.subVectors(hook.position, hand);
      rope.position.lerpVectors(hand, hook.position, 0.5);
      rope.scale.y = direction.length();
      rope.quaternion.setFromUnitVectors(axis, direction.normalize());
    }
    const floor = ground(walkable, state.x, state.z, state.y);
    footprint.position.set(state.x, floor + 0.003, state.z);
    footprint.visible = !driving;
    for (const car of cars) {
      car.root.position.set(car.x, 0, car.z);
      car.root.rotation.y = car.shade.rotation.z = car.yaw;
      car.shade.position.set(car.x, 0.003, car.z);
    }
  }
  function follow(dt) {
    // Keep the target inside the collision body, even under tables.
    const height = driving ? 0.103 : 0.089;
    cameraY = clamp(
      mix(cameraY, state.y + height, 1 - Math.exp(-dt * 25)),
      state.y + 0.063,
      state.y + height,
    );
    if (!free(obstacles, state.x, state.z, cameraY, 0.006, 0.038)) cameraY = state.y + 0.06;
    const target = { x: state.x, y: cameraY, z: state.z };
    if (preview && (preview.timer -= dt) < 0) preview = null;
    const arm = zoom * (driving ? 1.24 : 1) * clamp(0.75 / camera.aspect, 1, 1.73);
    const p = orbit(driving ? obstacles : walkable, target, yaw, Math.max(pitch, -0.125), arm);
    let fov = baseFov + Math.min(29, Math.max(0, (Math.min(arm, 0.419) - p.reach) * 164));
    camera.position.set(p.x, p.y, p.z);
    camera.lookAt(target.x, target.y + Math.max(0, -pitch - 0.125) * p.reach, target.z);
    if (preview) {
      const item = preview.target;
      // Each switch has a clear viewing position on the accessible side of its fixture.
      const [x, y, z] = item.view;
      camera.position.set(x, y, z);
      camera.lookAt(item.x, item.y, item.z);
      fov = baseFov;
    }
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  }
  function fitMap() {
    const w = innerWidth,
      h = innerHeight;
    const reserveX = w > 600 ? (h > 590 ? 280 : 224) : 0;
    const reserveY = w <= 600 ? 174 : 0;
    const ratio = w / h;
    const cx = 2.1,
      cz = 2.85,
      tilt = 1.09;
    const sx = Math.sin(mapYaw),
      sz = Math.cos(mapYaw);
    const width = 4.6 * Math.abs(sz) + 8.1 * Math.abs(sx);
    const height = (4.6 * Math.abs(sx) + 8.1 * Math.abs(sz)) * Math.sin(tilt) + 0.96;
    const span = Math.max((width * h) / (w - reserveX), (height * h) / (h - reserveY)) * 1.055;
    mapCamera.position.set(
      cx + sx * Math.cos(tilt) * 14,
      0.41 + 14 * Math.sin(tilt),
      cz + sz * Math.cos(tilt) * 14,
    );
    mapCamera.lookAt(cx, 0.41, cz);
    mapCamera.left = (-span * (ratio + reserveX / h)) / 2;
    mapCamera.right = mapCamera.left + span * ratio;
    mapCamera.bottom = (-span * (1 + reserveY / h)) / 2;
    mapCamera.top = mapCamera.bottom + span;
    mapCamera.updateProjectionMatrix();
  }
  let baseFov = 56,
    needsPaint = true;
  function resize() {
    needsPaint = true;
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    baseFov = camera.fov = camera.aspect < 0.8 ? 72 : 56;
    camera.updateProjectionMatrix();
    fitMap();
  }
  window.addEventListener("resize", resize);
  resize();
  function frame(now) {
    const dt = Math.min(0.075, (now - last) / 1000);
    last = now;
    if (mode === "play") {
      const stick = control.read();
      const steps = Math.ceil(dt * 120);
      for (let i = 0; i < steps; i++) step(dt / steps, stick);
      pose();
      follow(dt);
      context();
      if (driving) sound.motor(driving.speed);
      if (toast > 0 && (toast -= dt) <= 0) $("status").hidden = true;
      if (finished && (wait -= dt) <= 0) {
        finished = false;
        setMode("pause");
      }
      if (shake > 0) {
        shake -= dt;
        sparkles.forEach((s, i) => {
          s.position.y += dt * (0.13 + 0.056 * (i % 5));
          s.position.x += dt * 0.239 * Math.cos(i * 2.4);
          s.position.z += dt * 0.239 * Math.sin(i * 2.4);
          s.scale.setScalar(Math.max(0, shake * 2.38));
          if (shake <= 0) s.visible = false;
        });
      }
    }
    for (const s of stars) {
      if (!s.root.visible) continue;
      s.root.position.y =
        s.y + (mode === "map" ? 0.24 : 0.083) + (reduced.matches ? 0 : Math.sin(time * 3 + s.id) * 0.011);
      s.token.rotation.x = mode === "map" ? -1.1 : 0;
      s.token.rotation.y =
        mode === "map"
          ? mapYaw
          : Math.atan2(camera.position.x - s.x, camera.position.z - s.z) +
            (reduced.matches ? 0 : Math.sin(time * 2.8 + s.id) * 0.72);
    }
    if (mode === "play" || needsPaint) renderer.render(scene, mode === "map" ? mapCamera : camera);
    needsPaint = false;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
