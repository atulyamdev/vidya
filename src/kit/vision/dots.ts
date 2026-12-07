import type { DotSettings } from '../library/types';

/**
 * Picture → dot-to-dot outline.
 *
 * 1. Draw the picture on white at a small working size (fast, and noise-free).
 * 2. Find its lines: dark strokes for drawings ('lines'), or brightness edges for photos
 *    and clip art ('edges').
 * 3. Thin them to 1-pixel-wide skeletons, trace them into chains, drop tiny bits.
 * 4. Walk each chain and drop a dot every `spacing` pixels.
 *
 * Coordinates in the result are normalised (0–1) so they fit any canvas size.
 */
export interface DotPicture {
  /** width / height of the picture. */
  aspect: number;
  /** Dot centres, normalised: [x0, y0, x1, y1, …]. */
  dots: Float32Array;
  /** The traced outline as polylines, normalised; used for the faint guide. */
  guides: Float32Array[];
  /** Which mode was used (resolves 'auto'). */
  mode: 'lines' | 'edges';
}

const WORK = 512;

export function makeDotPicture(source: CanvasImageSource & { width: number; height: number }, s: DotSettings): DotPicture {
  const srcW = (source as HTMLImageElement).naturalWidth || source.width;
  const srcH = (source as HTMLImageElement).naturalHeight || source.height;
  const scale = WORK / Math.max(srcW, srcH);
  const w = Math.max(8, Math.round(srcW * scale));
  const h = Math.max(8, Math.round(srcH * scale));

  const canvas = new OffscreenCanvas(w, h);
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(source, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);

  const lum = new Float32Array(w * h);
  for (let i = 0, p = 0; i < lum.length; i++, p += 4) {
    lum[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
  }

  const mode = s.mode === 'auto' ? guessMode(lum) : s.mode;
  const mask = mode === 'lines' ? darkLines(lum, s.detail) : edges(lum, w, h, s.detail);
  thin(mask, w, h);
  // Drop specks: whole connected bits smaller than this (pieces between crossings stay).
  removeSmallComponents(mask, w, h, Math.max(6, 40 - s.detail * 0.34));
  const chains = trace(mask, w, h).filter((c) => c.length >= 4);

  const dots = placeDots(chains, s.spacing);
  const norm = (arr: ArrayLike<number>) => {
    const out = new Float32Array(arr.length);
    for (let i = 0; i < arr.length; i += 2) {
      out[i] = arr[i] / w;
      out[i + 1] = arr[i + 1] / h;
    }
    return out;
  };
  return { aspect: w / h, dots: norm(dots), guides: chains.map(norm), mode };
}

/** Mostly white page with a little dark ink → a drawing. Otherwise treat it as a photo. */
function guessMode(lum: Float32Array): 'lines' | 'edges' {
  let light = 0;
  let dark = 0;
  for (const v of lum) {
    if (v > 200) light++;
    else if (v < 110) dark++;
  }
  return light / lum.length > 0.6 && dark / lum.length < 0.25 ? 'lines' : 'edges';
}

function darkLines(lum: Float32Array, detail: number): Uint8Array {
  const threshold = 80 + detail * 1.4; // 80 (only black ink) … 220 (light pencil too)
  const mask = new Uint8Array(lum.length);
  for (let i = 0; i < lum.length; i++) mask[i] = lum[i] < threshold ? 1 : 0;
  return mask;
}

function edges(lum: Float32Array, w: number, h: number, detail: number): Uint8Array {
  const blurred = blur(blur(lum, w, h), w, h);
  const mag = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const gx =
        -blurred[i - w - 1] - 2 * blurred[i - 1] - blurred[i + w - 1] +
        blurred[i - w + 1] + 2 * blurred[i + 1] + blurred[i + w + 1];
      const gy =
        -blurred[i - w - 1] - 2 * blurred[i - w] - blurred[i - w + 1] +
        blurred[i + w - 1] + 2 * blurred[i + w] + blurred[i + w + 1];
      mag[i] = Math.hypot(gx, gy);
    }
  }
  // Adaptive: keep the strongest edges of *this* picture, so dark or low-contrast photos
  // work too. Detail 0 keeps the top 3% of pixels, detail 100 the top 15%.
  const keepFraction = 0.03 + (detail / 100) * 0.12;
  const sample: number[] = [];
  for (let i = 0; i < mag.length; i += 3) sample.push(mag[i]);
  sample.sort((a, b) => b - a);
  const threshold = Math.max(24, sample[Math.floor(sample.length * keepFraction)] ?? 0);
  const mask = new Uint8Array(w * h);
  for (let i = 0; i < mag.length; i++) mask[i] = mag[i] > threshold ? 1 : 0;
  return mask;
}

function blur(src: Float32Array, w: number, h: number): Float32Array {
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const l = x > 0 ? x - 1 : x;
      const r = x < w - 1 ? x + 1 : x;
      tmp[y * w + x] = (src[y * w + l] + 2 * src[y * w + x] + src[y * w + r]) / 4;
    }
  }
  for (let y = 0; y < h; y++) {
    const u = y > 0 ? y - 1 : y;
    const d = y < h - 1 ? y + 1 : y;
    for (let x = 0; x < w; x++) out[y * w + x] = (tmp[u * w + x] + 2 * tmp[y * w + x] + tmp[d * w + x]) / 4;
  }
  return out;
}

/** Zhang–Suen thinning: shrink every line to a 1-pixel-wide centre line (in place). */
function thin(m: Uint8Array, w: number, h: number) {
  // Clear the border so neighbour lookups never leave the image.
  for (let x = 0; x < w; x++) m[x] = m[(h - 1) * w + x] = 0;
  for (let y = 0; y < h; y++) m[y * w] = m[y * w + w - 1] = 0;

  const remove: number[] = [];
  let changed = true;
  while (changed) {
    changed = false;
    for (let pass = 0; pass < 2; pass++) {
      remove.length = 0;
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = y * w + x;
          if (!m[i]) continue;
          const p2 = m[i - w], p3 = m[i - w + 1], p4 = m[i + 1], p5 = m[i + w + 1];
          const p6 = m[i + w], p7 = m[i + w - 1], p8 = m[i - 1], p9 = m[i - w - 1];
          const b = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9;
          if (b < 2 || b > 6) continue;
          const a =
            (+(!p2 && p3)) + (+(!p3 && p4)) + (+(!p4 && p5)) + (+(!p5 && p6)) +
            (+(!p6 && p7)) + (+(!p7 && p8)) + (+(!p8 && p9)) + (+(!p9 && p2));
          if (a !== 1) continue;
          if (pass === 0 ? p2 * p4 * p6 || p4 * p6 * p8 : p2 * p4 * p8 || p2 * p6 * p8) continue;
          remove.push(i);
        }
      }
      for (const i of remove) m[i] = 0;
      if (remove.length) changed = true;
    }
  }
}

function removeSmallComponents(m: Uint8Array, w: number, h: number, minPixels: number) {
  const label = new Int32Array(m.length);
  const stack: number[] = [];
  const members: number[] = [];
  let next = 1;
  for (let start = 0; start < m.length; start++) {
    if (!m[start] || label[start]) continue;
    members.length = 0;
    stack.push(start);
    label[start] = next;
    while (stack.length) {
      const i = stack.pop()!;
      members.push(i);
      const x = i % w;
      const y = (i - x) / w;
      for (const [dx, dy] of NB) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const j = ny * w + nx;
        if (m[j] && !label[j]) {
          label[j] = next;
          stack.push(j);
        }
      }
    }
    if (members.length < minPixels) for (const i of members) m[i] = 0;
    next++;
  }
}

const NB = [
  [1, 0], [0, 1], [-1, 0], [0, -1], // straight neighbours first: smoother chains
  [1, 1], [-1, 1], [-1, -1], [1, -1],
];

/** Follow skeleton pixels into chains [x0, y0, x1, y1, …]. Endpoints first, then loops. */
function trace(m: Uint8Array, w: number, h: number): number[][] {
  const seen = new Uint8Array(m.length);
  const degree = (x: number, y: number) => {
    let n = 0;
    for (const [dx, dy] of NB) if (m[(y + dy) * w + x + dx]) n++;
    return n;
  };
  const walk = (sx: number, sy: number) => {
    const chain = [sx, sy];
    seen[sy * w + sx] = 1;
    let x = sx;
    let y = sy;
    for (;;) {
      let moved = false;
      for (const [dx, dy] of NB) {
        const nx = x + dx;
        const ny = y + dy;
        const j = ny * w + nx;
        if (m[j] && !seen[j]) {
          seen[j] = 1;
          chain.push(nx, ny);
          x = nx;
          y = ny;
          moved = true;
          break;
        }
      }
      if (!moved) return chain;
    }
  };

  const chains: number[][] = [];
  for (const endpointsOnly of [true, false]) {
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (!m[i] || seen[i]) continue;
        if (endpointsOnly && degree(x, y) !== 1) continue;
        chains.push(walk(x, y));
      }
    }
  }
  return chains;
}

/** A dot every `spacing` px along each chain, skipping dots that crowd an earlier one. */
function placeDots(chains: number[][], spacing: number): number[] {
  const out: number[] = [];
  const cell = spacing * 0.6;
  const grid = new Map<string, Array<[number, number]>>();
  const crowded = (x: number, y: number) => {
    const cx = Math.floor(x / cell);
    const cy = Math.floor(y / cell);
    for (let gx = cx - 1; gx <= cx + 1; gx++) {
      for (let gy = cy - 1; gy <= cy + 1; gy++) {
        for (const [px, py] of grid.get(`${gx},${gy}`) ?? []) {
          if ((px - x) ** 2 + (py - y) ** 2 < cell * cell) return true;
        }
      }
    }
    return false;
  };
  const put = (x: number, y: number) => {
    if (crowded(x, y)) return;
    out.push(x, y);
    const key = `${Math.floor(x / cell)},${Math.floor(y / cell)}`;
    (grid.get(key) ?? grid.set(key, []).get(key)!).push([x, y]);
  };

  for (const c of chains) {
    put(c[0], c[1]);
    let since = 0;
    for (let i = 2; i < c.length; i += 2) {
      since += Math.hypot(c[i] - c[i - 2], c[i + 1] - c[i - 1]);
      if (since >= spacing) {
        put(c[i], c[i + 1]);
        since = 0;
      }
    }
    put(c[c.length - 2], c[c.length - 1]);
  }
  return out;
}
