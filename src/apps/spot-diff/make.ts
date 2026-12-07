import { shuffle } from '../../kit/random';

/**
 * Builds a spot-the-difference pair from any picture: the right-hand copy gets a few
 * changes (a missing piece, an extra shape, a shape in another colour, a shape gone).
 */
export const SIZE = 600;
const CELL = 60;
const RADIUS = 30;
const MIN_GAP = 120;

export interface Diff {
  x: number;
  y: number;
  kind: 'missing' | 'extra' | 'colour' | 'gone';
}

export interface DiffPair {
  left: HTMLCanvasElement;
  right: HTMLCanvasElement;
  diffs: Diff[];
}

const COLOURS = ['#FF595E', '#FFCA3A', '#8AC926', '#1982C4', '#6A4C93', '#FF8A3D', '#F15BB5', '#00BBF9'];
type Shape = 'star' | 'heart' | 'ball' | 'flower' | 'triangle';
const SHAPES: Shape[] = ['star', 'heart', 'ball', 'flower', 'triangle'];

function drawShape(ctx: CanvasRenderingContext2D, shape: Shape, x: number, y: number, r: number, colour: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = colour;
  ctx.strokeStyle = '#2B2340';
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  switch (shape) {
    case 'star':
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rr = i % 2 ? r * 0.45 : r;
        ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      break;
    case 'heart':
      ctx.moveTo(0, r * 0.85);
      ctx.bezierCurveTo(-r * 1.3, -r * 0.1, -r * 0.6, -r * 1.1, 0, -r * 0.4);
      ctx.bezierCurveTo(r * 0.6, -r * 1.1, r * 1.3, -r * 0.1, 0, r * 0.85);
      break;
    case 'ball':
      ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
      break;
    case 'flower':
      for (let i = 0; i < 5; i++) {
        const a = (i * 2 * Math.PI) / 5;
        ctx.moveTo(Math.cos(a) * r * 0.55 + r * 0.38, Math.sin(a) * r * 0.55);
        ctx.arc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.38, 0, Math.PI * 2);
      }
      break;
    case 'triangle':
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.95, r * 0.75);
      ctx.lineTo(-r * 0.95, r * 0.75);
      ctx.closePath();
      break;
  }
  ctx.fill();
  ctx.stroke();
  if (shape === 'flower') {
    ctx.beginPath();
    ctx.fillStyle = '#FFE066';
    ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function blank(): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = c.height = SIZE;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, SIZE, SIZE);
  return [c, ctx];
}

export function makePair(img: HTMLImageElement, count: number): DiffPair {
  const [left, lctx] = blank();
  const w = img.naturalWidth || 1;
  const h = img.naturalHeight || 1;
  const k = Math.min((SIZE - 40) / w, (SIZE - 40) / h);
  lctx.drawImage(img, (SIZE - w * k) / 2, (SIZE - h * k) / 2, w * k, h * k);

  // How busy each cell is (share of dark or strongly coloured pixels).
  const data = lctx.getImageData(0, 0, SIZE, SIZE).data;
  const cells: { x: number; y: number; busy: number }[] = [];
  for (let cy = 0; cy < SIZE / CELL; cy++)
    for (let cx = 0; cx < SIZE / CELL; cx++) {
      let n = 0;
      for (let y = cy * CELL; y < (cy + 1) * CELL; y += 2)
        for (let x = cx * CELL; x < (cx + 1) * CELL; x += 2) {
          const i = (y * SIZE + x) * 4;
          const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          if (lum < 170) n++;
        }
      cells.push({ x: cx * CELL + CELL / 2, y: cy * CELL + CELL / 2, busy: n / ((CELL / 2) * (CELL / 2)) });
    }
  const inner = (c: { x: number; y: number }) => c.x > 40 && c.x < SIZE - 40 && c.y > 40 && c.y < SIZE - 40;
  const busy = shuffle(cells.filter((c) => c.busy > 0.05 && inner(c)));
  const empty = shuffle(cells.filter((c) => c.busy < 0.005 && inner(c)));
  const taken: { x: number; y: number }[] = [];
  const free = (c: { x: number; y: number }) => taken.every((t) => Math.hypot(t.x - c.x, t.y - c.y) >= MIN_GAP);
  const take = (list: typeof cells) => {
    const c = list.find(free);
    if (c) taken.push(c);
    return c;
  };

  // Decorations both pictures share (some later change or vanish on the right).
  type Deco = { x: number; y: number; shape: Shape; colour: string };
  const shared: Deco[] = [];
  const plan = shuffle<Diff['kind']>(['missing', 'extra', 'colour', 'gone', 'missing', 'extra', 'colour'])
    .slice(0, count);
  const diffs: Diff[] = [];
  const changes: (() => void)[] = [];
  const [right, rctx] = blank();

  for (const kind of plan) {
    let k2 = kind;
    let spot = kind === 'missing' ? take(busy) : take(empty);
    if (!spot) {
      // Fall back to whatever space is left.
      k2 = kind === 'missing' ? 'extra' : 'missing';
      spot = k2 === 'missing' ? take(busy) : take(empty);
    }
    if (!spot) continue;
    const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    const colour = COLOURS[Math.floor(Math.random() * COLOURS.length)];
    const s = spot;
    if (k2 === 'colour' || k2 === 'gone') shared.push({ x: s.x, y: s.y, shape, colour });
    diffs.push({ x: s.x, y: s.y, kind: k2 });
    changes.push(() => {
      if (k2 === 'missing') {
        rctx.fillStyle = '#fff';
        rctx.beginPath();
        rctx.arc(s.x, s.y, RADIUS + 4, 0, Math.PI * 2);
        rctx.fill();
      } else if (k2 === 'extra') {
        drawShape(rctx, shape, s.x, s.y, RADIUS - 4, colour);
      } else if (k2 === 'colour') {
        const other = COLOURS.filter((c) => c !== colour);
        drawShape(rctx, shape, s.x, s.y, RADIUS - 4, other[Math.floor(Math.random() * other.length)]);
      }
      // 'gone': simply not drawn on the right.
    });
  }

  // A couple of shapes that stay the same, so not every shape is a difference.
  for (let i = 0; i < 2; i++) {
    const s = take(empty);
    if (s) shared.push({ x: s.x, y: s.y, shape: SHAPES[(i * 2 + 1) % SHAPES.length], colour: COLOURS[(i * 3 + 2) % COLOURS.length] });
  }

  rctx.drawImage(left, 0, 0);
  for (const d of shared) drawShape(lctx, d.shape, d.x, d.y, RADIUS - 4, d.colour);
  for (const d of shared) {
    const diff = diffs.find((x) => x.x === d.x && x.y === d.y);
    if (!diff) drawShape(rctx, d.shape, d.x, d.y, RADIUS - 4, d.colour);
  }
  changes.forEach((fn) => fn());
  return { left, right, diffs };
}
