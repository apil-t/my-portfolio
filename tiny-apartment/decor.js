import * as T from "three";

function grain(type) {
  const pixels = new Uint8Array(256 * 256 * 4);
  let seed = 137;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let y = 0; y < 256; y++) {
    const line = random() * 22;
    for (let x = 0; x < 256; x++) {
      const offset = 4 * (x + 256 * y);
      const vein = Math.sin((y + Math.sin(x * 0.025) * 1.64) * 0.736);
      let level = 255 - random() * 11;
      if (type === "wood") level -= line + 10 * (1 + vein);
      if (type === "fabric") level -= ((x % 2) + (y % 2)) * 15 + random() * 16;
      if (type === "tile") level -= 4 * (1 + Math.cos(x * 0.049 + Math.sin(y * 0.025) * 3));
      pixels.fill(level, offset, offset + 3);
      pixels[offset + 3] = 255;
    }
  }
  const texture = new T.DataTexture(pixels, 256, 256);
  texture.generateMipmaps = true;
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  if (type === "fabric") texture.repeat.set(3, 3);
  texture.magFilter = T.LinearFilter;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function decorate(room) {
  const { scene, world, surface, oval, group, block, cylinder, mesh, player, body, plant, shadow, obstacle } =
    room;
  scene.background = new T.Color(0xb1dcf0);
  scene.fog = new T.FogExp2(0xffedda, 0.073);
  const wood = grain("wood"),
    fabric = grain("fabric"),
    tile = grain("tile");
  for (const c of [0x95572e, 0x633727]) surface(c).map = wood;
  for (const c of [0x295984, 0x18446c, 0x133352, 0xdce9d9, 0xb53942]) surface(c).map = fabric;
  for (const c of [0xeee6d7, 0xefe8dd, 0xebe3d6, 0xf0e8da]) {
    const floor = surface(c);
    floor.map = tile;
    floor.roughness = 0.46;
  }
  const navy = 0x23304a,
    cream = 0xfff3d6,
    marigold = 0xffab21;
  // Stitched hiking pack, straps and a tiny badge.
  block(body, 0, 0.048, -0.0165, 0.028, 0.031, 0.016, 0xe46a14, 0.007);
  block(body, 0, 0.046, -0.024, 0.023, 0.016, 0.005, marigold, 0.003);
  block(body, 0, 0.051, -0.0268, 0.018, 0.002, 0.001, cream);
  block(body, 0, 0.057, -0.024, 0.009, 0.005, 0.002, cream, 0.001);
  block(body, 0, 0.062, -0.017, 0.019, 0.005, 0.01, marigold, 0.002);
  for (const sign of [-1, 1]) {
    block(body, sign * 0.013, 0.054, 0.004, 0.0035, 0.023, 0.019, marigold, 0.0015);
    oval(body, sign * 0.0076, 0.079, 0.0177, 0.0008, 0.0009, 0.0005, cream);
    oval(body, sign * 0.013, 0.074, 0.014, 0.0023, 0.0011, 0.0015, 0xe37854);
    oval(body, sign * 0.018, 0.083, -0.003, 0.0045, 0.007, 0.009, 0x281e23);
  }
  for (let i = 0; i < 7; i++)
    oval(
      body,
      0.014 * Math.cos(i * 2.4),
      0.096 + 0.0015 * Math.cos(i),
      0.011 * Math.sin(i * 2.4),
      0.0075,
      0.0057,
      0.0075,
      0x271d24,
    );
  player.traverse((child) => {
    child.castShadow = false;
  });
  // Cushions and piping.
  for (const z of [4.79, 5.555]) {
    block(world, 3.351, 0.389, z, 0.006, 0.008, 0.64, 0x5682a3, 0.002);
    const pillow = group(world, 3.823, 0.614, z + (z < 5 ? -0.174 : 0.17), z < 5 ? 0.32 : -0.29);
    pillow.rotation.z = -0.25;
    block(pillow, 0, 0, 0, 0.143, 0.31, 0.312, z < 5 ? 0xf3a43b : 0x52b9ae, 0.069);
    for (const y of [-0.074, 0, 0.074]) block(pillow, -0.072, y, 0, 0.004, 0.011, 0.207, cream, 0.002);
    obstacle(3.827, pillow.position.z, 0.16, 0.31, 0.769, 0.47, "Cushion", true);
  }
  // A little reading spot.
  for (let i = 0; i < 2; i++) {
    const book = group(world, 2.917, 0.39 + i * 0.031, 4.92, 0.1 - i * 0.28);
    const color = [0x135e68, 0xfa6544][i];
    for (const y of [0.002, 0.028]) block(book, 0, y, 0, 0.176, 0.004, 0.231, color, 0.002);
    block(book, 0, 0.015, 0, 0.171, 0.022, 0.224, cream, 0.003);
    block(book, -0.085, 0.015, 0, 0.007, 0.03, 0.231, color, 0.003);
    block(book, 0.008, 0.03, 0.037, 0.106, 0.001, 0.043, cream);
  }
  obstacle(2.917, 4.92, 0.199, 0.25, 0.453, 0.387, "Books");
  const cup = group(world, 2.936, 0.39, 5.431);
  cylinder(cup, 0, 0.048, 0, 0.046, 0.096, 0xf29433);
  cylinder(cup, 0, 0.097, 0, 0.042, 0.003, cream);
  cylinder(cup, 0, 0.099, 0, 0.037, 0.002, 0x4e221b);
  mesh(cup, new T.TorusGeometry(0.024, 0.006, 8, 22), 0xf29433, 0.052, 0.052, 0);
  shadow(2.937, 5.43, 0.192, 0.154, 0.391);
  obstacle(2.94, 5.43, 0.1, 0.1, 0.49, 0.39, "Mug");
  plant(3.818, 0, 4.093, 1.17, 0xc96737);
  // Framed geometric landscape over the hall bookshelf.
  const art = group(world, 3.24, 1.963, 3.738);
  block(art, 0, 0, 0, 0.811, 0.572, 0.035, 0x713d29, 0.012);
  block(art, 0, 0, 0.018, 0.77, 0.531, 0.005, cream);
  block(art, 0, 0, 0.022, 0.698, 0.464, 0.004, 0xfac48b);
  cylinder(art, 0.14, 0.057, 0.026, 0.111, 0.003, 0xfff4b7).rotation.x = Math.PI / 2;
  for (let i = 0; i < 3; i++)
    oval(
      art,
      (i - 1) * 0.124,
      -0.1 - 0.032 * i,
      0.029 + i * 0.005,
      0.21,
      0.126 - i * 0.035,
      0.006,
      [0xdf674d, 0x396786, navy][i],
    );
  // A reading lamp, with an independently switchable pool of light.
  cylinder(world, 2.351, 0.898, 6.519, 0.09, 0.03, navy);
  cylinder(world, 2.351, 1.002, 6.519, 0.012, 0.192, 0xb17c39);
  const shade = new T.MeshStandardMaterial({ color: 0xfdb247, emissive: 0xffb644, emissiveIntensity: 0 });
  mesh(world, new T.CylinderGeometry(0.083, 0.123, 0.155, 24), shade, 2.351, 1.16, 6.519);
  room.lamp = new T.PointLight(0xffaa3b, 0, 1.67, 1.6);
  room.lamp.position.set(2.351, 1.068, 6.519);
  world.add(room.lamp);
  room.lampshade = shade;
  obstacle(2.35, 6.519, 0.153, 0.153, 1.24, 0.88);
  // A small, original skyline beyond the railing.
  room.skyline = group(scene);
  for (let n = 0; n < 18; n++) {
    const x = -11 + n * 1.52,
      h = 0.86 + Math.cos(n * 13.14) * 1.26,
      z = -5.8 - Math.sin(n * 4.87) * 1.2;
    block(
      room.skyline,
      x,
      h - 2.5,
      z,
      1.48,
      5,
      1.2,
      [0x92b6d3, 0x96c1bc, 0xe2c8ba, 0xd8cfc7][n % 4],
    ).castShadow = false;
    for (let j = 0; j < 3; j++)
      block(room.skyline, x, h - 0.3 - j * 0.55, z + 0.61, 1.25, 0.19, 0.02, 0x6896b1).castShadow = false;
  }
}
