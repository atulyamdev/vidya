import { useEffect, useState } from 'react';
import { imageUrl, loadImageElement, type DotSettings, type LibraryImage } from '../library';
import { makeDotPicture, type DotPicture } from './dots';
import type { LayerPainter } from '../canvas/DrawingBoard';

export { makeDotPicture, type DotPicture };

/** Load a library picture and turn it into dots; recomputes when settings change. */
export function useDotPicture(img: LibraryImage | undefined, settings: DotSettings | undefined) {
  const [el, setEl] = useState<HTMLImageElement>();
  const [result, setResult] = useState<{ pic?: DotPicture; error?: string }>({});

  useEffect(() => {
    if (!img) return;
    let alive = true;
    loadImageElement(imageUrl(img))
      .then((e) => alive && setEl(e))
      .catch(() => alive && setResult({ error: 'This picture could not be opened.' }));
    return () => {
      alive = false;
    };
  }, [img]);

  const key = settings ? `${settings.mode}|${settings.detail}|${settings.spacing}` : '';
  useEffect(() => {
    if (!el || !settings) return;
    // Let the screen paint first; dot-making takes a moment on big pictures.
    const t = setTimeout(() => {
      try {
        setResult({ pic: makeDotPicture(el, settings) });
      } catch (e) {
        console.error(e);
        setResult({ error: 'Could not make dots from this picture.' });
      }
    }, 30);
    return () => clearTimeout(t);
  }, [el, key]);

  return { ...result, el };
}

/** Stroke traced outline chains (normalised) onto a canvas. */
export function strokeChains(ctx: CanvasRenderingContext2D, chains: Float32Array[], w: number, h: number, width: number) {
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const g of chains) {
    ctx.beginPath();
    ctx.moveTo(g[0] * w, g[1] * h);
    for (let i = 2; i < g.length; i += 4) ctx.lineTo(g[i] * w, g[i + 1] * h);
    ctx.lineTo(g[g.length - 2] * w, g[g.length - 1] * h);
    ctx.stroke();
  }
}

export interface DotLayerStyle {
  /** Dot colour. Light by default so it hides under the child's colouring. */
  dotColor?: string;
  /** Dot radius as a share of the paper's shorter side. */
  dotSize?: number;
  guideColor?: string;
}

/**
 * Draws the dots (and optional faint outline). Used as the board's underlay, so paint
 * covers it; the outline also acts as a wall for the fill bucket.
 */
export function dotLayer(pic: DotPicture, guide: boolean, style: DotLayerStyle = {}): LayerPainter {
  const { dotColor = '#B9B2CC', dotSize = 0.0065, guideColor = 'rgba(43, 35, 64, 0.12)' } = style;
  return {
    draw(ctx, w, h, scale) {
      if (guide) {
        ctx.strokeStyle = guideColor;
        strokeChains(ctx, pic.guides, w, h, 3 * scale);
      }
      const r = Math.max(2.2 * scale, Math.min(w, h) * dotSize);
      ctx.fillStyle = dotColor;
      for (let i = 0; i < pic.dots.length; i += 2) {
        ctx.beginPath();
        ctx.arc(pic.dots[i] * w, pic.dots[i + 1] * h, r, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    walls: guide
      ? (ctx, w, h, scale) => {
          ctx.strokeStyle = '#000';
          strokeChains(ctx, pic.guides, w, h, 3 * scale);
        }
      : undefined,
  };
}
