import { useMemo, useRef, useState } from 'react';
import type { ActivityProps } from '../types';
import { PaintStudio } from '../../kit/canvas/PaintStudio';
import type { LayerPainter } from '../../kit/canvas/DrawingBoard';
import { makeDotPicture, type DotPicture } from '../../kit/vision';
import { confetti, playSound, speak } from '../../kit/feedback';
import { recordFinish } from '../../kit/progress';
import { IconButton } from '../../kit/ui';
import { ArrowLeftIcon, ArrowRightIcon } from '../../kit/ui/icons';
import './trace.css';

const SETS = [
  { id: 'upper', label: 'ABC', chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('') },
  { id: 'lower', label: 'abc', chars: 'abcdefghijklmnopqrstuvwxyz'.split('') },
  { id: 'digits', label: '123', chars: '0123456789'.split('') },
] as const;

const WORDS: Record<string, string> = {
  a: 'apple', b: 'ball', c: 'cat', d: 'dog', e: 'elephant', f: 'fish', g: 'globe', h: 'house', i: 'ice cream',
  j: 'jupiter', k: 'key', l: 'leaf', m: 'moon', n: 'nose', o: 'owl', p: 'planet', q: 'queen', r: 'rocket',
  s: 'sun', t: 'tree', u: 'umbrella', v: 'volcano', w: 'watermelon', x: 'x-ray', y: 'yo-yo', z: 'zebra',
};
const NUMBERS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

function sayChar(ch: string) {
  if (/\d/.test(ch)) return speak(`${NUMBERS[Number(ch)]}`);
  const lower = ch.toLowerCase();
  const kind = ch === lower ? 'small' : 'big';
  speak(`${kind} ${ch}. ${ch.toUpperCase()} is for ${WORDS[lower]}.`);
}

/** Trace Letters & Numbers: big dotted letters to trace with a finger. */
export default function Trace(_: ActivityProps) {
  const [setId, setSetId] = useState<(typeof SETS)[number]['id']>('upper');
  const [ch, setCh] = useState<string | null>(null);
  const set = SETS.find((s) => s.id === setId)!;

  if (ch) {
    const all = set.chars as readonly string[];
    const i = all.indexOf(ch);
    const go = (d: number) => {
      const next = all[(i + d + all.length) % all.length];
      playSound('pop');
      sayChar(next);
      setCh(next);
    };
    return <TraceScreen key={ch} ch={ch} onPrev={() => go(-1)} onNext={() => go(1)} onPictures={() => setCh(null)} />;
  }

  return (
    <div className="trace-pick">
      <header className="trace-pick__head">
        <h1>
          <span aria-hidden>✍️</span> Trace
        </h1>
        <div className="trace-pick__tabs" role="tablist">
          {SETS.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={s.id === setId}
              onClick={() => {
                playSound('tap');
                setSetId(s.id);
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
      </header>
      <div className="scroll">
        <div className="trace-pick__grid">
          {set.chars.map((c) => (
            <button
              key={c}
              type="button"
              className="trace-pick__char"
              onClick={() => {
                playSound('pop');
                sayChar(c);
                setCh(c);
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const FONT = '"Andika", "Comic Neue", "Nunito", "Roboto", "Arial", sans-serif';
const SIZE = 512;
/** Handwriting lines, as a share of the height. */
const LINES = { top: 0.18, mid: 0.44, base: 0.78 };

function glyphCanvas(ch: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = SIZE;
  c.height = SIZE;
  const x = c.getContext('2d')!;
  x.fillStyle = '#fff';
  x.fillRect(0, 0, SIZE, SIZE);
  x.fillStyle = '#000';
  // Cap height ≈ 0.7 × font size; scale so capitals reach the top line.
  x.font = `700 ${Math.round((LINES.base - LINES.top) * SIZE / 0.72)}px ${FONT}`;
  x.textAlign = 'center';
  x.textBaseline = 'alphabetic';
  x.fillText(ch, SIZE / 2, LINES.base * SIZE);
  return c;
}

function TraceScreen({
  ch,
  onPrev,
  onNext,
  onPictures,
}: {
  ch: string;
  onPrev: () => void;
  onNext: () => void;
  onPictures: () => void;
}) {
  const glyph = useMemo(() => glyphCanvas(ch), [ch]);
  // The letter's centre line becomes the dots.
  const pic = useMemo<DotPicture>(() => makeDotPicture(glyph, { mode: 'lines', detail: 50, spacing: 30, guide: false }), [glyph]);
  const underlay = useMemo(() => traceLayer(glyph, pic), [glyph, pic]);
  const celebrated = useRef(false);

  return (
    <PaintStudio
      activityId="trace"
      workKey={`char-${ch.charCodeAt(0)}`}
      title={/\d/.test(ch) ? `Number ${ch}` : `Letter ${ch}`}
      aspect={1}
      underlay={underlay}
      defaultSize={28}
      onPictures={onPictures}
      cheer="Great tracing! I saved it."
      onStroke={(board) => {
        if (celebrated.current) return;
        if (board.coverage(pic.dots, 0.02) >= 0.85) {
          celebrated.current = true;
          confetti(60);
          playSound('cheer');
          speak(`Well done! You traced ${/\d/.test(ch) ? NUMBERS[Number(ch)] : ch}!`);
          void recordFinish('trace', { item: ch, title: /\d/.test(ch) ? `Number ${ch}` : `Letter ${ch}` });
        }
      }}
      extraActions={
        <>
          <IconButton label="Previous" onClick={onPrev}>
            <ArrowLeftIcon />
          </IconButton>
          <IconButton label="Next" onClick={onNext}>
            <ArrowRightIcon />
          </IconButton>
        </>
      }
    />
  );
}

/** Handwriting lines, the letter's shape in a soft tint, and the dots on its centre line. */
function traceLayer(glyph: HTMLCanvasElement, pic: DotPicture): LayerPainter {
  const tinted = document.createElement('canvas');
  tinted.width = glyph.width;
  tinted.height = glyph.height;
  const t = tinted.getContext('2d')!;
  const src = glyph.getContext('2d')!.getImageData(0, 0, glyph.width, glyph.height);
  for (let i = 0; i < src.data.length; i += 4) {
    const ink = src.data[i] < 128;
    src.data[i] = 0xee;
    src.data[i + 1] = 0xe8;
    src.data[i + 2] = 0xf7;
    src.data[i + 3] = ink ? 255 : 0;
  }
  t.putImageData(src, 0, 0);

  return {
    draw(ctx, w, h, scale) {
      ctx.strokeStyle = '#D9E4F5';
      ctx.lineWidth = 2 * scale;
      for (const y of [LINES.top, LINES.base]) {
        ctx.beginPath();
        ctx.moveTo(0, y * h);
        ctx.lineTo(w, y * h);
        ctx.stroke();
      }
      ctx.setLineDash([10 * scale, 10 * scale]);
      ctx.beginPath();
      ctx.moveTo(0, LINES.mid * h);
      ctx.lineTo(w, LINES.mid * h);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.drawImage(tinted, 0, 0, w, h);
      const r = Math.min(w, h) * 0.011;
      ctx.fillStyle = '#B9B2CC';
      for (let i = 0; i < pic.dots.length; i += 2) {
        ctx.beginPath();
        ctx.arc(pic.dots[i] * w, pic.dots[i + 1] * h, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // A green start dot on the first dot of the first stroke.
      if (pic.guides[0]) {
        ctx.fillStyle = '#3BB273';
        ctx.beginPath();
        ctx.arc(pic.guides[0][0] * w, pic.guides[0][1] * h, r * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  };
}
