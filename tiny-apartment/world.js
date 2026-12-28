import * as T from "three";
import { solid } from "./physics.js";
import { decorate } from "./decor.js";

// Coordinates and dimensions in metres, with the balcony at negative Z.
export function buildWorld() {
  const scene = new T.Scene();
  const tile = 0.6;
  const ceilingHeight = 2.64;
  const sunlight = new T.DirectionalLight(0xffedce, 2.29);
  sunlight.position.set(9, 5.9, 5.3);
  sunlight.target.position.set(2.1, 0, 3);
  sunlight.castShadow = true;
  sunlight.shadow.mapSize.set(2048, 2048);
  Object.assign(sunlight.shadow.camera, { left: -5.2, right: 5.2, top: 5.2, bottom: -5.2, near: 1, far: 24 });
  sunlight.shadow.camera.updateProjectionMatrix();
  sunlight.shadow.bias = -0.00016;
  sunlight.shadow.normalBias = 0.007;
  const sky = new T.HemisphereLight(0xfff9f2, 0xd9c0b8, 1.48);
  scene.add(sunlight, sunlight.target, sky);
  const fill = new T.DirectionalLight(0xbde5ff, 0.85);
  fill.position.set(-5, 3, -3);
  scene.add(fill);
  const world = new T.Group();
  scene.add(world);
  const materials = new Map();
  const geometries = new Map();
  const walls = [];
  const obstacles = [];
  const pi = Math.PI;
  const tau = pi * 2;
  const ivory = 0xfff7de,
    linen = 0xfffcf3,
    sand = 0xe2d2b8,
    oak = 0x95572e;
  const walnut = 0x633727,
    midnight = 0x192437,
    stone = 0x565461,
    steel = 0xb1b8bb;
  const blue = 0x18446c,
    aqua = 0x48b5ae,
    cherry = 0xd94c43;
  const gold = 0xffac41,
    mint = 0x91bdb6,
    slate = 0x324059;

  function surface(color) {
    if (color.isMaterial) return color;
    if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({ color, roughness: 0.78 }));
    return materials.get(color);
  }
  function group(parent, x = 0, y = 0, z = 0, yaw = 0) {
    const node = new T.Group();
    node.position.set(x, y, z);
    node.rotation.y = yaw;
    parent.add(node);
    return node;
  }
  function mesh(parent, geometry, color, x, y, z) {
    const part = new T.Mesh(geometry, surface(color));
    part.position.set(x, y, z);
    part.receiveShadow = part.castShadow = true;
    parent.add(part);
    return part;
  }
  const cube = new T.BoxGeometry(1, 1, 1);
  const sphere = new T.SphereGeometry(1, 18, 12);
  const drum = new T.CylinderGeometry(1, 1, 1, 28);
  function block(parent, x, y, z, width, height, depth, color, bevel = 0) {
    let shape = cube;
    if (bevel) {
      const key = [width, height, depth, bevel].join("/");
      if (!geometries.has(key)) {
        const geometry = new T.BoxGeometry(width, height, depth, 6, 6, 6);
        const pos = geometry.attributes.position;
        const normals = geometry.attributes.normal;
        const radius = Math.min(bevel, width * 0.48, height * 0.48, depth * 0.48);
        const half = new T.Vector3(width / 2 - radius, height / 2 - radius, depth / 2 - radius);
        const min = half.clone().negate();
        const p = new T.Vector3();
        for (let i = 0; i < pos.count; i++) {
          p.fromBufferAttribute(pos, i);
          const inner = p.clone().clamp(min, half);
          const normal = p.sub(inner).normalize();
          inner.addScaledVector(normal, radius);
          pos.setXYZ(i, inner.x, inner.y, inner.z);
          normals.setXYZ(i, normal.x, normal.y, normal.z);
        }
        geometries.set(key, geometry);
      }
      shape = geometries.get(key);
    }
    const part = mesh(parent, shape, color, x, y, z);
    if (!bevel) part.scale.set(width, height, depth);
    return part;
  }
  function oval(parent, x, y, z, rx, ry, rz, color) {
    const part = mesh(parent, sphere, color, x, y, z);
    part.scale.set(rx, ry, rz);
    return part;
  }
  function cylinder(parent, x, y, z, radius, height, color) {
    const part = mesh(parent, drum, color, x, y, z);
    part.scale.set(radius, height, radius);
    return part;
  }

  function obstacle(...args) {
    obstacles.push(solid(...args));
  }
  function wall(x, z, w, d, cut = 0.34, color = ivory, height = ceilingHeight) {
    const g = group(world, x, 0, z);
    block(g, 0, height / 2, 0, w, height, d, color);
    block(g, 0, 0.05, 0, w + 0.012, 0.1, d + 0.012, sand);
    block(g, 0, height, 0, w + 0.008, 0.018, d + 0.008, linen);
    walls.push({ g, cut: cut / height });
    obstacle(x, z, w, d);
    return g;
  }
  // Soft contact shading under objects stays visible in both cameras.
  const mask = document.createElement("canvas");
  mask.width = mask.height = 128;
  const paint = mask.getContext("2d");
  const fade = paint.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, "rgba(255,255,255,.84)");
  fade.addColorStop(0.55, "rgba(255,255,255,.42)");
  fade.addColorStop(1, "rgba(255,255,255,0)");
  paint.fillStyle = fade;
  paint.fillRect(0, 0, 128, 128);
  const maskTexture = new T.CanvasTexture(mask);
  const shade = new T.MeshBasicMaterial({
    map: maskTexture,
    color: 0x422618,
    opacity: 0.4,
    transparent: true,
    depthWrite: false,
  });
  const flat = new T.PlaneGeometry(1, 1);
  function shadow(x, z, w, d, y = 0.002) {
    const part = mesh(world, flat, shade, x, y, z);
    part.rotation.x = -pi / 2;
    part.scale.set(w, d, 1);
    part.castShadow = part.receiveShadow = false;
    return part;
  }
  block(world, 2.1, -0.152, 3.36, 4.42, 0.23, 6.94, 0xba9271, 0.035);
  block(world, 2.1, -0.046, 3.36, 4.39, 0.08, 6.91, 0xb7ac9e);
  const tileColors = [0xeee6d7, 0xefe8dd, 0xebe3d6, 0xf0e8da];
  for (let ix = 0; ix < 7; ix++) {
    for (let iz = 0; iz < 12; iz++) {
      const depth = Math.min(tile, 6.72 - iz * tile);
      const floor = block(
        world,
        (ix + 0.5) * tile,
        -0.012,
        iz * tile + depth / 2,
        tile - 0.006,
        0.024,
        depth - 0.006,
        tileColors[(ix * 7 + iz * 3) % 4],
      );
      floor.castShadow = false;
    }
  }
  // Upper and right walls, front entry, kitchen return and the two bedroom openings.

  // Split this wall so daylight passes through the hall window.
  wall(4.25, 2.2, 0.1, 4.4, 0.63);
  wall(4.25, 6.29, 0.1, 0.86, 0.63);
  wall(4.25, 5.13, 0.1, 1.46, 0.63, ivory, 0.917);
  const lintel = block(world, 4.25, 2.4, 5.13, 0.1, 0.48, 1.46, ivory);
  wall(-0.05, 3.36, 0.1, 6.72, 0.2);
  wall(2.08, 6.77, 4.36, 0.1, 0.18);
  wall(1.68, 0.155, 0.12, 0.31, 0.48);
  wall(1.68, 2.395, 0.12, 2.65, 0.42);
  wall(0.81, 1.56, 1.62, 0.12, 0.37);
  wall(3.39, 3.66, 1.62, 0.12, 0.47);
  // Open the left half of the balcony slider.
  wall(0.84, -0.05, 1.86, 0.1, 0.6);
  wall(3.88, -0.05, 0.76, 0.1, 0.52);
  const sliding = wall(3.05, -0.05, 0.9, 0.055, 0.46, aqua, 2.15);
  for (const x of [-0.44, 0.04, 0.44]) block(sliding, x, 1.08, 0, 0.028, 2.16, 0.08, linen);
  // Stop at the balcony threshold (z = 0). The map lifts this whole group away.
  const ceiling = group(world, 0, ceilingHeight, 0);
  const plaster = new T.MeshStandardMaterial({ color: linen, emissive: 0xb1c5db, emissiveIntensity: 0.56 });
  block(ceiling, 2.1, 0.05, 3.41, 4.4, 0.1, 6.82, plaster);
  obstacle(2.1, 3.36, 4.2, 6.72, ceilingHeight + 0.1, ceilingHeight);
  block(ceiling, 2.635, -0.245, -0.05, 1.73, 0.49, 0.1, ivory);
  const diffuser = new T.MeshBasicMaterial({ color: 0xfff9e8 });
  for (const [x, z] of [[2.1, 5.17], [2.97, 1.83], [0.86, 3.05], [0.81, 0.75]]) {
    cylinder(ceiling, x, -0.018, z, 0.152, 0.036, sand);
    cylinder(ceiling, x, -0.036, z, 0.132, 0.012, diffuser);
  }
  const door = group(world, 1.2, 0, 6.71);
  block(door, 0, 1.07, 0, 0.9, 2.14, 0.046, walnut);
  block(door, -0.34, 0.99, -0.045, 0.045, 0.19, 0.055, gold, 0.015);
  walls.push({ g: door, cut: 0.11 });
  block(world, 1.2, 0.006, 6.5, 0.81, 0.012, 0.37, 0x8296a5, 0.008);
  block(world, 2.04, 0.006, 0.14, 0.49, 0.012, 0.245, blue);
  block(world, 1.91, 0.006, 0.67, 0.3, 0.012, 0.52, stone);
  for (const z of [0.56, 0.7]) {
    oval(world, 1.96, 0.025, z, 0.126, 0.012, 0.049, 0x81858e);
    oval(world, 1.9, 0.045, z, 0.064, 0.025, 0.049, 0x999da9);
  }
  const windowFrame = group(world, 4.185, 0, 5.13, -pi / 2);
  block(windowFrame, 0, 1.53, 0, 1.39, 1.19, 0.028, new T.MeshBasicMaterial({ color: 0xbde6ff })).castShadow =
    false;
  for (const x of [-0.72, 0, 0.72]) block(windowFrame, x, 1.54, 0.024, 0.045, 1.26, 0.06, linen);
  for (const y of [0.915, 2.16]) block(windowFrame, 0, y, 0.03, 1.49, 0.06, 0.115, linen);
  for (let n = 0; n < 7; n++) block(windowFrame, 0, 1.04 + n * 0.165, 0.05, 1.42, 0.013, 0.013, stone);
  walls.push({ g: windowFrame, cut: 0.56 });
  function plant(x, y, z, s, pot = ivory) {
    const sprout = group(world, x, y, z);
    sprout.scale.setScalar(s);
    cylinder(sprout, 0, 0.099, 0, 0.106, 0.197, pot);
    cylinder(sprout, 0, 0.19, 0, 0.112, 0.036, pot);
    cylinder(sprout, 0, 0.211, 0, 0.095, 0.006, walnut);
    for (let i = 0; i < 11; i++) {
      const stem = group(sprout, 0, 0.205, 0, i * 2.4);
      const len = 0.22 + (i % 4) * 0.039;
      stem.rotation.z = -0.2 - (i % 5) * 0.19;
      cylinder(stem, 0, len * 0.38, 0, 0.005, len * 0.77, 0x466739);
      oval(stem, 0, len * 0.76, 0, 0.038, len * 0.35, 0.055, [0x396635, 0x6ea747, 0x447d4c, 0x98b840][i % 4]);
    }
    if (y === 0) {
      obstacle(x, z, 0.215 * s, 0.215 * s, 0.22 * s);
      shadow(x, z, s * 0.43, s * 0.43);
    }
  }
  // Hall. The coffee table is roughly one tile deep and a tile and a half long.
  shadow(3.74, 5.17, 1.56, 2.7);
  block(world, 3.78, 0.193, 5.17, 0.8, 0.28, 1.87, 0x133352, 0.065);
  block(world, 4.075, 0.49, 5.17, 0.2, 0.6, 1.87, blue, 0.08);
  for (const z of [4.32, 6.02]) block(world, 3.76, 0.363, z, 0.81, 0.55, 0.18, blue, 0.055);
  for (const z of [4.79, 5.555]) {
    block(world, 3.675, 0.384, z, 0.651, 0.175, 0.756, 0x295984, 0.073);
    block(world, 3.97, 0.651, z, 0.208, 0.491, 0.751, blue, 0.098).rotation.z = -0.15;
  }
  obstacle(3.76, 5.17, 0.82, 1.88, 0.473, 0, "Sofa");
  obstacle(4.02, 5.17, 0.31, 1.55, 0.895, 0.469, "Backrest");
  for (const z of [4.32, 6.02]) obstacle(3.76, z, 0.81, 0.18, 0.64, 0.47, "Armrest");
  obstacle(3.735, 4.34, 0.38, 0.28, 0.8, 0.636, "Blankets");
  shadow(2.82, 5.17, 1.19, 1.55);
  block(world, 2.82, 0.357, 5.17, 0.6, 0.065, 0.9, oak, 0.009);
  obstacle(2.82, 5.17, 0.6, 0.9, 0.39, 0.323, "Coffee table");
  for (const z of [4.743, 5.597]) {
    block(world, 2.82, 0.022, z, 0.6, 0.044, 0.045, walnut, 0.004);
    for (const x of [2.543, 3.097]) block(world, x, 0.189, z, 0.046, 0.333, 0.045, walnut, 0.005);
    obstacle(2.82, z, 0.6, 0.05, 0.345);
  }
  for (let i = 0; i < 6; i++) block(world, 2.82, 0.3905, 4.814 + i * 0.143, 0.586, 0.001, 0.003, walnut);
  for (let i = 0; i < 3; i++)
    block(world, 3.735, 0.663 + i * 0.052, 4.34, 0.38, 0.057, 0.28, [linen, mint, sand][i], 0.024);
  oval(world, 3.718, 0.819, 4.39, 0.068, 0.067, 0.067, 0xf48ca2);
  for (const z of [4.369, 4.411]) oval(world, 3.653, 0.816, z, 0.005, 0.007, 0.006, midnight);
  function guitar(x, z, s, wood) {
    const instrument = group(world, x, 0.03, z, -2.4);
    instrument.scale.setScalar(s);
    instrument.rotation.x = -0.08;
    oval(instrument, 0, 0.17, 0, 0.181, 0.2, 0.072, wood);
    oval(instrument, 0, 0.359, 0, 0.141, 0.132, 0.062, wood);
    cylinder(instrument, 0, 0.308, 0.058, 0.048, 0.017, midnight).rotation.x = pi / 2;
    block(instrument, 0, 0.604, 0.05, 0.059, 0.485, 0.029, walnut);
    block(instrument, 0, 0.898, 0.05, 0.085, 0.147, 0.042, walnut, 0.02);
    block(instrument, 0, 0.148, 0.074, 0.123, 0.036, 0.016, walnut);
    for (let i = 0; i < 4; i++) block(instrument, -0.018 + i * 0.012, 0.49, 0.086, 0.0016, 0.7, 0.002, sand);
    for (let i = 0; i < 3; i++) block(instrument, 0, 0.854 + i * 0.04, 0.051, 0.114, 0.013, 0.014, steel);
    return instrument;
  }
  const acoustic = guitar(3.905, 6.5, 1, 0xdf8836);
  guitar(3.76, 6.39, 0.62, 0x974827);
  obstacle(3.84, 6.48, 0.424, 0.33, 1);
  shadow(3.84, 6.48, 0.71, 0.48);
  function rack(x, z, width, depth, tier) {
    const shelf = group(world, x, 0, z);
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        block(
          shelf,
          sx * (width / 2 - 0.01),
          tier * 2,
          sz * (depth / 2 - 0.01),
          0.018,
          tier * 4,
          0.018,
          linen,
        );
      }
    for (let i = 0; i < 5; i++) block(shelf, 0, i * tier + 0.018, 0, width, 0.024, depth, linen);
    shadow(x, z, width * 1.5, depth * 1.82);
    obstacle(x, z, width, depth, tier * 4 + 0.03, 0, tier > 0.3 ? "Bookshelf" : "Shoe rack");
    return shelf;
  }
  const shelf = rack(3.24, 3.877, 0.64, 0.3, 0.304);
  for (let i = 0; i < 3; i++) {
    block(shelf, 0, i * 0.304 + 0.119, 0, 0.531, 0.176, 0.275, [0x923935, midnight, cherry][i], 0.01);
    block(shelf, 0, i * 0.304 + 0.2, 0, 0.541, 0.036, 0.288, [0xb55241, slate, cherry][i], 0.005);
    block(shelf, -0.15, i * 0.304 + 0.103, 0.14, 0.123, 0.037, 0.002, linen);
  }
  const bookColors = [0x418f9d, 0xb85c35, 0xe9bd77, 0x684138, 0x435d83, 0xe99576];
  for (let i = 0; i < 5; i++) {
    block(shelf, -0.125, 0.962 + 0.03 * i, 0, 0.27, 0.028, 0.156, bookColors[i]);
    block(shelf, 0.105 + i * 0.043, 1.383, 0, 0.039, 0.257 - i * 0.015, 0.148, bookColors[i]);
  }
  block(shelf, -0.121, 1.318, 0, 0.33, 0.139, 0.236, 0xc59462, 0.008);
  obstacle(3.119, 3.877, 0.33, 0.236, 1.39, 1.24, "Box");
  obstacle(3.427, 3.877, 0.22, 0.15, 1.51, 1.24, "Books");
  // The little panda sitting on the second shelf.
  oval(shelf, 0.163, 1.032, 0.05, 0.077, 0.09, 0.07, midnight);
  oval(shelf, 0.163, 1.13, 0.052, 0.082, 0.068, 0.07, linen);
  for (const side of [-1, 1]) {
    oval(shelf, 0.163 + side * 0.057, 1.18, 0.043, 0.029, 0.026, 0.024, midnight);
    oval(shelf, 0.163 + side * 0.032, 1.134, 0.115, 0.016, 0.021, 0.011, midnight);
    oval(shelf, 0.163 + side * 0.048, 0.982, 0.096, 0.033, 0.032, 0.049, midnight);
  }
  oval(shelf, 0.163, 1.112, 0.123, 0.012, 0.009, 0.01, midnight);
  const shoes = rack(2.35, 6.524, 0.39, 0.324, 0.213);
  for (let i = 0; i < 4; i++)
    for (const x of [-0.08, 0.08]) {
      oval(shoes, x, 0.076 + i * 0.213, 0, 0.055, 0.049, 0.132, [sand, linen, stone, slate][i]);
    }
  cylinder(world, 1.927, 0.411, 6.505, 0.156, 0.034, linen);
  for (let i = 0; i < 3; i++)
    cylinder(
      world,
      1.927 + Math.sin((i * tau) / 3) * 0.129,
      0.196,
      6.505 + Math.cos((i * tau) / 3) * 0.129,
      0.012,
      0.395,
      linen,
    );
  plant(1.927, 0.431, 6.505, 0.68);
  obstacle(1.927, 6.505, 0.32, 0.32, 0.67);
  for (let i = 0; i < 2; i++) {
    cylinder(world, 2.73 + i * 0.205, 0.35, 6.56, 0.088, 0.7, [slate, stone][i]);
    cylinder(world, 2.73 + i * 0.205, 0.706, 6.56, 0.068, 0.012, midnight);
  }
  obstacle(2.83, 6.56, 0.43, 0.18, 0.71);
  // A stylized landscape switches on inside each display.
  function screen(parent, x, y, z, w, h, facing) {
    const monitor = group(parent, x, y, z, facing);
    block(monitor, 0, 0, 0, w, h, 0.03, midnight, 0.012);
    const display = group(monitor, 0, 0, 0.017);
    const art = document.createElement("canvas");
    art.width = 512;
    art.height = 288;
    const ctx = art.getContext("2d");
    const skyPaint = ctx.createLinearGradient(0, 0, 0, 288);
    skyPaint.addColorStop(0, "#5858bb");
    skyPaint.addColorStop(0.51, "#ee7e91");
    skyPaint.addColorStop(1, "#ffd088");
    ctx.fillStyle = skyPaint;
    ctx.fillRect(0, 0, 512, 288);
    ctx.fillStyle = "#ffe4a1";
    ctx.beginPath();
    ctx.arc(320, 133, 56, 0, tau);
    ctx.fill();
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ["#aa5574", "#583967", "#25254e"][i];
      ctx.beginPath();
      ctx.moveTo(0, 288);
      for (let step = 0; step <= 16; step++) {
        ctx.lineTo(
          step * 32,
          153 + i * 35 + Math.sin(step * 1.25 + i) * 16 + Math.sin(step * 0.48 + i * 2) * 33,
        );
      }
      ctx.lineTo(512, 288);
      ctx.fill();
    }
    const texture = new T.CanvasTexture(art);
    texture.colorSpace = T.SRGBColorSpace;
    const panel = mesh(display, flat, new T.MeshBasicMaterial({ map: texture }), 0, 0, 0);
    panel.scale.set(w * 0.955, h * 0.93, 1);
    panel.receiveShadow = panel.castShadow = false;
    return display;
  }
  block(world, 0.208, 0.346, 5.8, 0.39, 0.562, 1.2, 0x666671, 0.018);
  for (let i = 0; i < 4; i++) {
    block(world, 0.409, 0.342, 5.35 + i * 0.3, 0.017, 0.542, 0.293, stone, 0.008);
    block(world, 0.422, 0.534, 5.35 + i * 0.3 + (i % 2 ? -0.11 : 0.11), 0.024, 0.104, 0.012, steel);
  }
  shadow(0.254, 5.8, 0.89, 1.72);
  obstacle(0.216, 5.8, 0.431, 1.2, 0.627, 0, "TV stand");
  obstacle(0.184, 5.8, 0.08, 0.789, 1.17, 0.625);
  obstacle(0.243, 5.316, 0.15, 0.15, 0.91, 0.625);
  block(world, 0.149, 0.676, 5.8, 0.052, 0.103, 0.19, midnight);
  for (const z of [5.265, 6.335]) {
    for (const x of [0.083, 0.341]) cylinder(world, x, 0.033, z, 0.026, 0.066, oak);
  }
  const tv = screen(world, 0.184, 0.933, 5.8, 0.789, 0.461, pi / 2);
  plant(0.243, 0.627, 5.316, 0.71);
  cylinder(world, 0.224, 0.754, 6.306, 0.051, 0.254, blue);
  block(world, 0.302, 0.621, 4.83, 0.59, 1.234, 0.63, steel, 0.043);
  obstacle(0.309, 4.83, 0.62, 0.634, 1.24, 0, "Fridge");
  shadow(0.3, 4.83, 1.03, 0.89);
  block(world, 0.601, 0.384, 4.83, 0.008, 0.018, 0.603, stone);
  block(world, 0.623, 0.834, 5.067, 0.038, 0.415, 0.027, stone, 0.012);
  for (let i = 0; i < 9; i++) {
    const magnet = block(
      world,
      0.604,
      0.63 + (i % 3) * 0.17,
      4.649 + Math.floor(i / 3) * 0.147 + Math.sin(i * 6) * 0.032,
      0.019,
      0.072,
      0.088,
      bookColors[i % 6],
      0.008,
    );
    magnet.rotation.x = Math.sin(7 * i) * 0.36;
  }
  cylinder(world, 0.36, 1.344, 4.966, 0.046, 0.219, blue);
  cylinder(world, 0.372, 1.355, 4.829, 0.042, 0.237, aqua);
  // Bedroom with the low mattress against the right wall.
  shadow(3.2, 2.047, 2.72, 2.02);
  block(world, 3.235, 0.084, 2.076, 1.89, 0.168, 1.5, 0x8fb6b4, 0.077);
  block(world, 3.235, 0.15, 2.076, 1.895, 0.076, 1.505, 0xdce9d9, 0.037);
  obstacle(3.235, 2.076, 1.895, 1.505, 0.19, 0, "Bed");
  obstacle(3.049, 2.055, 1.207, 1.318, 0.334, 0.185, "Duvet", true);
  obstacle(2.8, 2.29, 0.49, 0.892, 0.363, 0.316, "Throw", true);
  for (const z of [1.75, 2.405]) obstacle(3.911, z, 0.542, 0.531, 0.349, 0.18, "Pillow", true);
  for (let i = 0; i < 12; i++) {
    block(world, 2.38 + 0.157 * i, 0.189, 1.39, 0.077, 0.003, 0.033, 0x5e829e).rotation.y = 0.68;
    block(world, 2.38 + 0.157 * i, 0.189, 2.76, 0.077, 0.003, 0.033, 0x5e829e).rotation.y = -0.68;
  }
  for (const z of [1.75, 2.405]) {
    block(world, 3.959, 0.254, z, 0.383, 0.161, 0.531, linen, 0.074).rotation.z = 0.14;
    block(world, 3.765, 0.248, z, 0.219, 0.106, 0.471, mint, 0.043).rotation.z = 0.12;
  }
  // A continuous quilt keeps the raised edge and the throw in contact.
  block(world, 3.049, 0.253, 2.055, 1.207, 0.138, 1.318, linen, 0.033);
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 6; j++) {
      block(world, 2.576 + i * 0.2365, 0.302, 1.515 + j * 0.216, 0.238, 0.061, 0.218, linen, 0.026);
    }
  }
  const scarf = group(world, 2.8, 0.347, 2.29, -0.34);
  block(scarf, 0, 0, 0, 0.294, 0.033, 0.84, 0xb53942, 0.016);
  for (let k = 0; k < 9; k++)
    block(scarf, 0, 0.017, -0.384 + k * 0.093, 0.294, 0.003, 0.014, [midnight, 0xeeb281][k % 2]);
  for (const x of [-0.085, 0.085]) block(scarf, x, 0.019, 0, 0.011, 0.003, 0.82, midnight);
  const wardrobe = group(world, 3.395, 0, 3.36);
  block(wardrobe, 0, 1.16, 0, 1.589, 2.32, 0.46, stone, 0.019);
  for (const x of [-0.389, 0.389]) {
    block(wardrobe, x, 1.067, -0.241, 0.764, 2.048, 0.041, 0x6e6c76, 0.014);
    block(wardrobe, x * 1.84, 1.083, -0.278, 0.035, 0.304, 0.024, midnight);
  }
  block(wardrobe, -0.327, 1.18, -0.267, 0.395, 1.13, 0.016, 0xaccad0, 0.008);
  walls.push({ g: wardrobe, cut: 0.385 });
  obstacle(3.395, 3.36, 1.6, 0.571, 2.32);
  shadow(3.395, 3.31, 2.13, 0.964);
  block(world, 3.965, 0.35, 2.986, 0.38, 0.686, 0.237, 0x448a82, 0.06);
  obstacle(3.965, 2.986, 0.38, 0.237, 0.702);
  const desk = group(world, 3.914, 0, 0.633, -pi / 2);
  block(desk, 0, 0.735, 0, 1.067, 0.052, 0.539, linen, 0.012);
  obstacle(3.914, 0.633, 0.539, 1.067, 0.764, 0.706, "Desk");
  obstacle(4.062, 0.78, 0.05, 0.612, 1.212, 0.762);
  obstacle(4.064, 0.295, 0.05, 0.302, 0.98, 0.762);
  obstacle(3.774, 0.753, 0.106, 0.363, 0.803, 0.762);
  obstacle(3.801, 1.01, 0.094, 0.072, 0.81, 0.762);
  for (const x of [-0.487, 0.487])
    for (const z of [-0.224, 0.224]) {
      cylinder(desk, x, 0.355, z, 0.021, 0.71, linen);
      obstacle(3.914 - z, 0.633 + x, 0.05, 0.05, 0.71);
    }
  block(desk, 0, 0.767, 0.071, 0.899, 0.009, 0.348, slate, 0.004);
  block(desk, 0.12, 0.786, 0.14, 0.363, 0.027, 0.106, midnight, 0.011);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 13; j++) {
      block(desk, -0.033 + 0.0254 * j, 0.801, 0.104 + 0.0235 * i, 0.021, 0.004, 0.019, stone);
    }
  oval(desk, 0.377, 0.788, 0.116, 0.034, 0.019, 0.049, 0x8093c2);
  block(desk, 0.147, 0.821, -0.151, 0.04, 0.13, 0.043, steel);
  block(desk, 0.147, 0.77, -0.151, 0.203, 0.017, 0.132, steel);
  const monitor = screen(desk, 0.147, 1.038, -0.148, 0.612, 0.345, 0);
  block(desk, -0.338, 0.779, -0.039, 0.302, 0.018, 0.218, stone, 0.007);
  screen(desk, -0.338, 0.881, -0.151, 0.302, 0.192, 0);
  cylinder(desk, 0.466, 0.834, -0.113, 0.033, 0.141, ivory);
  for (let i = -1; i <= 1; i++)
    cylinder(desk, 0.466 + i * 0.014, 0.909, -0.113, 0.004, 0.149, [blue, cherry, stone][i + 1]).rotation.z =
      -0.065 * i;
  const chair = group(world, 3.385, 0, 0.676, -1.31);
  cylinder(chair, 0, 0.234, 0, 0.039, 0.396, linen);
  for (let i = 0; i < 5; i++) {
    const spoke = group(chair, 0, 0.069, 0, (tau * i) / 5);
    block(spoke, 0, 0, 0.115, 0.03, 0.042, 0.235, linen, 0.01);
    oval(spoke, 0, -0.04, 0.213, 0.03, 0.03, 0.03, stone);
  }
  block(chair, 0, 0.436, 0, 0.377, 0.071, 0.366, linen, 0.035);
  block(chair, 0, 0.47, 0, 0.346, 0.042, 0.338, slate, 0.018);
  block(chair, 0, 0.608, 0.186, 0.404, 0.237, 0.043, linen, 0.019).rotation.x = 0.14;
  shadow(3.385, 0.676, 0.843, 0.801);
  obstacle(3.385, 0.676, 0.4, 0.395, 0.493, 0, "Chair");
  obstacle(3.205, 0.729, 0.088, 0.402, 0.734, 0.48, "Chair back");
  // Kitchen cabinets alternate like the two finishes in the photos.
  const lime = 0x94bd49;
  const drawer = group(world, 0.602, 0.439, 3.214);
  block(drawer, 0, 0, 0, 0.025, 0.224, 0.432, ivory, 0.009);
  block(drawer, 0.025, 0.045, 0, 0.024, 0.024, 0.172, steel, 0.01);
  block(drawer, -0.137, -0.094, 0, 0.27, 0.018, 0.4, oak);
  for (const z of [-0.193, 0.193]) block(drawer, -0.137, -0.01, z, 0.27, 0.164, 0.014, sand);
  for (let j = 0; j < 4; j++)
    cylinder(drawer, -0.143, -0.07 + j * 0.027, 0, 0.093, 0.026, j % 2 ? mint : linen);
  block(world, 0.295, 0.435, 2.991, 0.58, 0.852, 2.694, ivory);
  block(world, 0.293, 0.884, 2.989, 0.593, 0.052, 2.704, 0x484547, 0.012);
  obstacle(0.297, 2.991, 0.594, 2.709, 0.92, 0, "Counter");
  obstacle(0.315, 2.617, 0.419, 0.69, 0.96, 0.91);
  obstacle(0.315, 2.763, 0.222, 0.222, 1.11, 0.94, "Pot");
  obstacle(0.16, 3.226, 0.08, 0.28, 1.11, 0.912);
  obstacle(0.193, 3.656, 0.253, 0.037, 1.18, 1.14);
  obstacle(0.825, 1.791, 1.56, 0.36, 2.2, 1.574);
  block(world, 1.1, 0.431, 1.878, 1.02, 0.86, 0.496, lime);
  block(world, 1.1, 0.884, 1.88, 1.034, 0.052, 0.516, stone, 0.01);
  obstacle(1.1, 1.88, 1.04, 0.516, 0.917, 0, "Counter");
  for (let i = 0; i < 6; i++) {
    const z = 1.876 + i * 0.446;
    if (i === 3) {
      block(world, 0.584, 0.711, z, 0.018, 0.302, 0.432, lime, 0.007);
      block(world, 0.584, 0.192, z, 0.018, 0.257, 0.432, lime, 0.007);
      block(world, 0.584, 0.44, z, 0.016, 0.23, 0.414, walnut);
      continue;
    }
    block(world, 0.584, 0.454, z, 0.018, 0.779, 0.432, i % 2 ? lime : ivory, 0.007);
    block(world, 0.611, 0.763, z, 0.019, 0.019, 0.153, steel, 0.006);
  }
  const uppers = group(world, 0, 0, 0);
  block(uppers, 0.825, 1.888, 1.791, 1.56, 0.625, 0.319, linen, 0.012);
  for (let i = 0; i < 4; i++) {
    block(uppers, 0.24 + i * 0.388, 1.888, 1.962, 0.374, 0.61, 0.028, i % 2 ? ivory : lime, 0.007);
    block(uppers, 0.254 + i * 0.388, 1.677, 1.982, 0.122, 0.016, 0.02, stone);
  }
  block(world, 0.315, 0.926, 2.617, 0.419, 0.035, 0.693, midnight, 0.018);
  for (const z of [2.453, 2.783]) cylinder(world, 0.315, 0.949, z, 0.113, 0.024, steel);
  cylinder(world, 0.315, 1.017, 2.763, 0.109, 0.121, 0x363e4e);
  cylinder(world, 0.315, 1.078, 2.763, 0.112, 0.016, steel);
  cylinder(world, 0.315, 1.097, 2.763, 0.022, 0.027, midnight);
  block(world, 0.315, 0.913, 3.656, 0.432, 0.021, 0.557, steel, 0.009);
  block(world, 0.315, 0.925, 3.656, 0.383, 0.012, 0.503, slate, 0.006);
  cylinder(world, 0.075, 1.039, 3.656, 0.021, 0.264, steel);
  block(world, 0.193, 1.166, 3.656, 0.253, 0.027, 0.037, steel, 0.011);
  const water = new T.MeshStandardMaterial({ color: 0x51cde2, transparent: true, opacity: 0.67 });
  for (let i = 0; i < 3; i++) {
    cylinder(world, 0.16, 0.998, 3.13 + 0.096 * i, 0.041, 0.178, [cherry, ivory, gold][i]);
    cylinder(world, 0.16, 1.097, 3.13 + 0.096 * i, 0.042, 0.025, stone);
  }
  // Washroom fixtures inferred beyond the photographed doorway.
  block(world, 0.804, 0.004, 0.748, 1.595, 0.008, 1.48, 0xc6b49d);
  block(world, 1.247, 0.351, 0.178, 0.416, 0.692, 0.28, linen, 0.053);
  oval(world, 1.244, 0.236, 0.452, 0.191, 0.193, 0.27, linen);
  oval(world, 1.244, 0.398, 0.45, 0.167, 0.039, 0.242, ivory);
  obstacle(1.245, 0.352, 0.439, 0.667, 0.74);
  cylinder(world, 0.882, 0.137, 0.257, 0.122, 0.279, 0x64adc8);
  cylinder(world, 0.882, 0.278, 0.257, 0.106, 0.013, blue);
  obstacle(0.882, 0.257, 0.25, 0.25, 0.28, 0, "Bucket");
  cylinder(world, 0.076, 0.974, 0.517, 0.017, 1.92, steel);
  block(world, 0.212, 1.924, 0.517, 0.3, 0.034, 0.045, steel, 0.011);
  cylinder(world, 0.354, 1.898, 0.517, 0.098, 0.028, steel);
  const shower = group(world, 0.353, 0.019, 0.52);
  for (let i = 0; i < 21; i++) {
    const angle = i * 2.4,
      radius = 0.017 + i * 0.003;
    cylinder(shower, Math.cos(angle) * radius, 0.94, Math.sin(angle) * radius, 0.003, 1.86, water);
  }
  oval(shower, 0, 0.014, 0, 0.316, 0.015, 0.362, water);
  block(world, 0.203, 0.373, 1.25, 0.365, 0.746, 0.45, ivory, 0.05);
  oval(world, 0.213, 0.761, 1.25, 0.203, 0.087, 0.227, linen);
  obstacle(0.204, 1.25, 0.401, 0.453, 0.85, 0, "Basin");
  // Turf, laundry and a row of potted plants along the balcony rail.
  block(world, 2.943, -0.136, -0.535, 2.583, 0.243, 1.068, 0xba9271, 0.025);
  block(world, 2.968, -0.009, -0.523, 2.48, 0.021, 1.028, 0x648348);
  for (let i = 0; i < 17; i++) block(world, 1.765 + i * 0.15, 0.548, -1.002, 0.014, 1.096, 0.018, slate);
  for (const y of [0.077, 1.088]) block(world, 2.967, y, -1, 2.47, 0.044, 0.032, midnight);
  wall(1.69, -0.558, 0.1, 0.966, 0.31);
  wall(4.25, -0.558, 0.1, 0.966, 0.4);
  plant(2.796, 0, -0.847, 0.91, 0xba6443);
  plant(3.051, 0, -0.835, 0.75);
  plant(3.319, 0, -0.849, 1.11, 0xd09d59);
  const washer = group(world, 3.876, 0, -0.526, -pi / 2);
  block(washer, 0, 0.437, 0, 0.62, 0.867, 0.609, 0x32343f, 0.035);
  cylinder(washer, 0, 0.387, 0.318, 0.239, 0.043, steel).rotation.x = pi / 2;
  cylinder(washer, 0, 0.387, 0.342, 0.208, 0.018, midnight).rotation.x = pi / 2;
  const spin = group(washer, 0, 0.387, 0.356);
  for (let i = 0; i < 6; i++) {
    const angle = (i * pi) / 3;
    oval(
      spin,
      0.118 * Math.cos(angle),
      0.118 * Math.sin(angle),
      0,
      0.044,
      0.063,
      0.009,
      [stone, blue, slate][i % 3],
    ).rotation.z = angle;
  }
  cylinder(washer, 0, 0.742, 0.32, 0.051, 0.036, steel).rotation.x = pi / 2;
  const washerDisplay = block(washer, 0.167, 0.746, 0.313, 0.139, 0.075, 0.018, midnight, 0.008);
  block(washer, 0, 0.885, 0, 0.602, 0.038, 0.605, 0xd97169, 0.017);
  for (const x of [-0.18, -0.031]) {
    cylinder(washer, x, 1.017, -0.138, 0.048, 0.23, 0x764388);
    cylinder(washer, x, 1.15, -0.138, 0.022, 0.05, cherry);
  }
  obstacle(3.857, -0.526, 0.679, 0.62, 0.906, 0, "Washer");
  obstacle(4.014, -0.631, 0.1, 0.246, 1.17, 0.9);
  shadow(3.83, -0.54, 1.02, 1.03);
  for (let i = 0; i < 7; i++) block(world, 1.842, 0.581, -0.767 + i * 0.071, 0.013, 1.16, 0.011, linen);
  for (const y of [0.14, 0.938]) block(world, 1.842, y, -0.544, 0.015, 0.018, 0.448, linen);
  obstacle(1.845, -0.555, 0.046, 0.49, 1.16);
  // A ten-centimetre figure, modelled on the white jacket, dark tee and dark hair.
  const player = group(scene);
  const body = group(player);
  const skin = 0xd48a5c;
  const hair = 0x201925;
  const arms = [],
    legs = [];
  block(body, 0, 0.048, 0, 0.029, 0.034, 0.018, midnight, 0.007);
  block(body, 0, 0.045, -0.005, 0.034, 0.032, 0.016, linen, 0.007);
  for (const side of [-1, 1]) {
    block(body, side * 0.011, 0.048, 0.006, 0.01, 0.035, 0.011, linen, 0.004);
    const leg = group(body, side * 0.008, 0.034, 0);
    legs.push(leg);
    block(leg, 0, -0.014, 0, 0.013, 0.029, 0.014, slate, 0.005);
    block(leg, 0, -0.03, 0.002, 0.014, 0.008, 0.021, linen, 0.003);
    const arm = group(body, side * 0.019, 0.058, 0);
    arms.push(arm);
    arm.rotation.z = side * 0.12;
    block(arm, 0, -0.011, 0, 0.01, 0.028, 0.013, linen, 0.005);
    oval(arm, 0, -0.026, 0, 0.0054, 0.006, 0.006, skin);
  }
  cylinder(body, 0, 0.066, 0, 0.008, 0.008, skin);
  block(body, 0, 0.078, 0, 0.038, 0.031, 0.034, skin, 0.014);
  oval(body, 0, 0.087, -0.004, 0.022, 0.014, 0.02, hair);
  for (let i = 0; i < 10; i++) {
    const angle = (i * tau) / 10;
    oval(
      body,
      0.015 * Math.cos(angle),
      0.09 + 0.002 * Math.sin(i * 7),
      0.012 * Math.sin(angle),
      0.006,
      0.007,
      0.007,
      hair,
    );
  }
  for (const side of [-1, 1]) {
    oval(body, 0.017 * side, 0.078, 0, 0.0037, 0.0043, 0.0043, skin);
    oval(body, 0.008 * side, 0.078, 0.0164, 0.0024, 0.003, 0.0015, midnight);
    block(body, 0.008 * side, 0.083, 0.0166, 0.007, 0.0013, 0.001, hair);
  }
  const smile = mesh(body, new T.TorusGeometry(0.0036, 0.00068, 6, 14, 2.33), 0x632d24, 0, 0.0743, 0.017);
  smile.rotation.z = 1.5 * pi - 1.165;
  player.traverse((object) => {
    object.castShadow = false;
  });
  const footprint = shadow(player.position.x, player.position.z, 0.116, 0.093);

  const tap = cylinder(world, 0.304, 1.043, 3.656, 0.011, 0.226, water);
  const room = {
    scene,
    world,
    walls,
    ceiling,
    lintel,
    obstacles,
    uppers,
    player,
    body,
    legs,
    arms,
    footprint,
    tv,
    monitor,
    shower,
    drawer,
    spin,
    washerDisplay,
    tap,
    acoustic,
    surface,
    block,
    cylinder,
    group,
    shadow,
    oval,
    mesh,
    flat,
    shade,
    maskTexture,
    plant,
    obstacle,
  };
  decorate(room);
  return room;
}
