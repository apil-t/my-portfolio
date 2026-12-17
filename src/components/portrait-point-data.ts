function findBackdrop({ data, width, height }: ImageData) {
  const mask = new Uint8Array(width * height);
  const queue = new Uint32Array(mask.length);
  let tail = 0;

  function visit(index: number) {
    if (mask[index]) return;
    const start = index * 4;
    const low = Math.min(data[start], data[start + 1], data[start + 2]);
    const high = Math.max(data[start], data[start + 1], data[start + 2]);
    if (low < 164 || high - low > 22) return;
    mask[index] = 1;
    queue[tail++] = index;
  }

  // Keep bright interior features such as teeth by removing only edge-connected backdrop.
  for (let x = 0; x < width; x++) {
    visit(x);
    visit((height - 1) * width + x);
  }
  for (let y = 1; y < height - 1; y++) {
    visit(y * width);
    visit(y * width + width - 1);
  }
  for (let head = 0; head < tail; head++) {
    const index = queue[head];
    const x = index % width;
    if (x > 0) visit(index - 1);
    if (x < width - 1) visit(index + 1);
    if (index >= width) visit(index - width);
    if (index < mask.length - width) visit(index + width);
  }
  return mask;
}

export function samplePortrait(image: HTMLImageElement, columns: number) {
  const surface = document.createElement("canvas");
  surface.width = columns;
  surface.height = Math.round(columns * image.naturalHeight / image.naturalWidth);
  const context = surface.getContext("2d");
  if (!context) return null;

  const { width, height } = surface;
  context.drawImage(image, 0, 0, width, height);
  const pixels = context.getImageData(0, 0, width, height);
  const backdrop = findBackdrop(pixels);
  const positions: number[] = [];
  const tones: number[] = [];
  let seed = 86413;

  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let row = 0; row < height; row++) {
    const y = row / height;
    const fade = Math.max(0, Math.min(1, (1 - y) / 0.2));
    for (let column = 0; column < width; column++) {
      const index = row * width + column;
      if (backdrop[index]) continue;

      const offset = index * 4;
      const { data } = pixels;
      const luma = (data[offset] * 0.2126 + data[offset + 1] * 0.7152 + data[offset + 2] * 0.0722) / 255;
      const edge = backdrop[index - 1] || backdrop[index + 1] || backdrop[index - width] || backdrop[index + width];
      const sample = random();
      if (sample > 0.14 + Math.pow(fade, 0.64) * (0.68 + luma * 0.4)) continue;

      const x = column / width;
      const luminance = Math.min(1, Math.max(0, (luma - 0.15) / 0.75) + (edge ? 0.17 : 0.025));
      const depth = Math.max(0, 1 - Math.hypot((x - 0.49) * 3.4, (y - 0.48) * 2.9));
      positions.push(
        ((column + (random() - 0.5) * 0.78) / width - 0.5) * 1.79,
        (0.5 - (row + (random() - 0.5) * 0.78) / height) * 1.86,
        depth * 0.18 + random() * 0.024,
      );
      tones.push(luminance, fade, random());
    }
  }

  // A thin dust field helps the silhouette feather into the hero background.
  for (let index = 0; index < 380; index++) {
    const angle = random() * Math.PI * 2;
    const radius = 0.77 + random() * 0.19;
    positions.push(Math.cos(angle) * radius, Math.sin(angle) * radius, random() * 0.11);
    tones.push(0.3 + random() * 0.22, 0.12 + random() * 0.32, random());
  }

  return { positions: new Float32Array(positions), tones: new Float32Array(tones) };
}
