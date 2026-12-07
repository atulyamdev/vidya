/**
 * Bucket fill for children's colouring.
 *
 * Fills the area around (sx, sy) on `paint` whose colour matches the tapped pixel,
 * stopping at lines the child drew and, optionally, at a `walls` mask (e.g. the faint
 * guide outline). Transparent paint counts as white paper.
 * The filled area grows by one pixel so no white halo is left along anti-aliased lines.
 *
 * Returns false when nothing changed (tapped an area already that colour).
 */
export function floodFill(
  paint: ImageData,
  sx: number,
  sy: number,
  rgb: [number, number, number],
  walls?: Uint8Array,
  tolerance = 60,
): boolean {
  const { width: w, height: h, data } = paint;
  sx = Math.floor(sx);
  sy = Math.floor(sy);
  if (sx < 0 || sy < 0 || sx >= w || sy >= h) return false;

  // Composite a pixel over white paper.
  const colourAt = (i: number): [number, number, number] => {
    const a = data[i + 3] / 255;
    return [data[i] * a + 255 * (1 - a), data[i + 1] * a + 255 * (1 - a), data[i + 2] * a + 255 * (1 - a)];
  };
  const seed = colourAt((sy * w + sx) * 4);
  if (Math.abs(seed[0] - rgb[0]) + Math.abs(seed[1] - rgb[1]) + Math.abs(seed[2] - rgb[2]) < 6) return false;
  if (walls?.[sy * w + sx]) return false;

  const tol = tolerance * 3;
  const matches = (p: number) => {
    if (walls?.[p]) return false;
    const c = colourAt(p * 4);
    return Math.abs(c[0] - seed[0]) + Math.abs(c[1] - seed[1]) + Math.abs(c[2] - seed[2]) <= tol;
  };

  const region = new Uint8Array(w * h);
  const stack = [sx, sy];
  while (stack.length) {
    const y = stack.pop()!;
    let x = stack.pop()!;
    if (region[y * w + x]) continue;
    // Walk left to the start of this run, then fill rightwards, queueing rows above/below.
    while (x > 0 && !region[y * w + x - 1] && matches(y * w + x - 1)) x--;
    let upOpen = false;
    let downOpen = false;
    for (; x < w; x++) {
      const p = y * w + x;
      if (region[p] || !matches(p)) break;
      region[p] = 1;
      if (y > 0) {
        const up = p - w;
        const ok = !region[up] && matches(up);
        if (ok && !upOpen) stack.push(x, y - 1);
        upOpen = ok;
      }
      if (y < h - 1) {
        const down = p + w;
        const ok = !region[down] && matches(down);
        if (ok && !downOpen) stack.push(x, y + 1);
        downOpen = ok;
      }
    }
  }

  // Paint the region plus a 1 px border.
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      const hit =
        region[p] ||
        (x > 0 && region[p - 1]) ||
        (x < w - 1 && region[p + 1]) ||
        (y > 0 && region[p - w]) ||
        (y < h - 1 && region[p + w]);
      if (!hit) continue;
      const i = p * 4;
      data[i] = rgb[0];
      data[i + 1] = rgb[1];
      data[i + 2] = rgb[2];
      data[i + 3] = 255;
    }
  }
  return true;
}

export function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
