import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { floodFill, hexToRgb } from './floodFill';
import './drawing.css';

export type Tool = 'brush' | 'fill' | 'eraser';

export interface DrawingBoardHandle {
  undo: () => boolean;
  clear: () => void;
  /** Picture as the child sees it (paper + paint + overlay). */
  exportPng: () => Promise<Blob>;
  /** Just the paint layer, for "carry on later". */
  paintPng: () => Promise<Blob>;
  loadPaint: (blob: Blob) => Promise<void>;
}

export interface OverlayPainter {
  /** Draw dots/outline etc. on top of the paint, in canvas pixels. */
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number, scale: number) => void;
  /** Lines the bucket fill must not cross (drawn opaque into a mask). */
  walls?: (ctx: CanvasRenderingContext2D, w: number, h: number, scale: number) => void;
}

const MAX_UNDO = 15;

/**
 * A paper-sized canvas for finger or stylus painting.
 * Layers (bottom → top): white paper, the child's paint, an overlay (dots, guide).
 */
export function DrawingBoard({
  aspect,
  overlay,
  tool,
  color,
  size,
  onStroke,
  onReady,
  ref,
}: {
  aspect: number;
  overlay?: OverlayPainter;
  tool: Tool;
  color: string;
  /** Brush width in CSS pixels. */
  size: number;
  /** Called after each finished stroke or fill (e.g. to play a sound or autosave). */
  onStroke?: (kind: Tool) => void;
  /** Called once, when the canvas first has a size (safe to loadPaint from here). */
  onReady?: () => void;
  ref?: Ref<DrawingBoardHandle>;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const paintRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const undoStack = useRef<ImageData[]>([]);
  const active = useRef<{ id: number; last: { x: number; y: number }; pen: boolean } | null>(null);
  const lastPenAt = useRef(0);
  const readyFired = useRef(false);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  // Fit the paper inside the frame, keeping the picture's shape.
  useEffect(() => {
    const frame = frameRef.current!;
    const ro = new ResizeObserver(() => {
      const fw = frame.clientWidth;
      const fh = frame.clientHeight;
      if (!fw || !fh) return;
      const w = Math.floor(Math.min(fw, fh * aspect));
      const h = Math.floor(w / aspect);
      setBox((b) => (b && b.w === w && b.h === h ? b : { w, h }));
    });
    ro.observe(frame);
    return () => ro.disconnect();
  }, [aspect]);

  // Resize canvases, keeping what was painted.
  useEffect(() => {
    if (!box) return;
    const paint = paintRef.current!;
    const W = Math.round(box.w * dpr);
    const H = Math.round(box.h * dpr);
    if (paint.width !== W || paint.height !== H) {
      const keep = paint.width && paint.height ? copyCanvas(paint) : null;
      paint.width = W;
      paint.height = H;
      if (keep) paint.getContext('2d')!.drawImage(keep, 0, 0, W, H);
      undoStack.current = [];
    }
    const ov = overlayRef.current!;
    ov.width = W;
    ov.height = H;
    const octx = ov.getContext('2d')!;
    octx.clearRect(0, 0, W, H);
    overlay?.draw(octx, W, H, dpr);
    if (!readyFired.current) {
      readyFired.current = true;
      onReady?.();
    }
  }, [box, overlay, dpr]);

  const ctx = () => paintRef.current!.getContext('2d', { willReadFrequently: true })!;

  const snapshot = () => {
    const c = paintRef.current!;
    undoStack.current.push(ctx().getImageData(0, 0, c.width, c.height));
    if (undoStack.current.length > MAX_UNDO) undoStack.current.shift();
  };

  const toCanvas = (e: { clientX: number; clientY: number }) => {
    const r = paintRef.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * paintRef.current!.width, y: ((e.clientY - r.top) / r.height) * paintRef.current!.height };
  };

  const wallsMask = useCallback((): Uint8Array | undefined => {
    if (!overlay?.walls) return undefined;
    const c = paintRef.current!;
    const off = new OffscreenCanvas(c.width, c.height);
    const octx = off.getContext('2d')! as unknown as CanvasRenderingContext2D;
    overlay.walls(octx, c.width, c.height, dpr);
    const { data } = octx.getImageData(0, 0, c.width, c.height);
    const mask = new Uint8Array(c.width * c.height);
    for (let i = 0; i < mask.length; i++) mask[i] = data[i * 4 + 3] > 100 ? 1 : 0;
    return mask;
  }, [overlay, dpr]);

  const strokeStyle = (pressure: number, pen: boolean) => {
    const c = ctx();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
    c.strokeStyle = color;
    c.fillStyle = color;
    const factor = pen ? 0.4 + Math.min(1, pressure || 0.5) * 1.2 : 1;
    c.lineWidth = (tool === 'eraser' ? size * 2 : size) * dpr * factor;
    return c;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pen = e.pointerType === 'pen';
    if (pen) lastPenAt.current = performance.now();
    // Palm rejection: while a stylus is in use, ignore touches.
    else if (e.pointerType === 'touch' && performance.now() - lastPenAt.current < 1500) return;
    if (active.current) return; // one finger at a time
    const p = toCanvas(e);

    if (tool === 'fill') {
      const c = paintRef.current!;
      const img = ctx().getImageData(0, 0, c.width, c.height);
      const before = ctx().getImageData(0, 0, c.width, c.height);
      if (floodFill(img, p.x, p.y, hexToRgb(color), wallsMask())) {
        undoStack.current.push(before);
        if (undoStack.current.length > MAX_UNDO) undoStack.current.shift();
        ctx().putImageData(img, 0, 0);
        onStroke?.('fill');
      }
      return;
    }

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Not capturable (e.g. synthetic events); the stroke still works without it.
    }
    snapshot();
    active.current = { id: e.pointerId, last: p, pen };
    // A dot for a single tap.
    const c = strokeStyle(e.pressure, pen);
    c.beginPath();
    c.arc(p.x, p.y, c.lineWidth / 2, 0, Math.PI * 2);
    c.fill();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const a = active.current;
    if (!a || a.id !== e.pointerId) return;
    if (a.pen) lastPenAt.current = performance.now();
    const events = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent];
    for (const ev of events.length ? events : [e.nativeEvent]) {
      const p = toCanvas(ev);
      const c = strokeStyle(ev.pressure, a.pen);
      c.beginPath();
      c.moveTo(a.last.x, a.last.y);
      c.lineTo(p.x, p.y);
      c.stroke();
      a.last = p;
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (active.current?.id !== e.pointerId) return;
    active.current = null;
    ctx().globalCompositeOperation = 'source-over';
    onStroke?.(tool);
  };

  useImperativeHandle(ref, () => ({
    undo: () => {
      const prev = undoStack.current.pop();
      if (!prev) return false;
      ctx().putImageData(prev, 0, 0);
      return true;
    },
    clear: () => {
      const c = paintRef.current!;
      snapshot();
      ctx().clearRect(0, 0, c.width, c.height);
    },
    exportPng: () => {
      if (!readyFired.current) return Promise.reject(new Error('Drawing board is not ready yet'));
      const paint = paintRef.current!;
      const out = document.createElement('canvas');
      out.width = paint.width;
      out.height = paint.height;
      const o = out.getContext('2d')!;
      o.fillStyle = '#fff';
      o.fillRect(0, 0, out.width, out.height);
      o.drawImage(paint, 0, 0);
      o.drawImage(overlayRef.current!, 0, 0);
      return toBlob(out);
    },
    paintPng: () => toBlob(paintRef.current!),
    loadPaint: async (blob) => {
      const bmp = await createImageBitmap(blob);
      const c = paintRef.current!;
      ctx().clearRect(0, 0, c.width, c.height);
      ctx().drawImage(bmp, 0, 0, c.width, c.height);
      undoStack.current = [];
    },
  }));

  return (
    <div className="board" ref={frameRef}>
      <div className="board__paper" style={box ? { width: box.w, height: box.h } : { visibility: 'hidden' }}>
        <canvas
          ref={paintRef}
          className={`board__paint board__paint--${tool}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
        <canvas ref={overlayRef} className="board__overlay" aria-hidden />
      </div>
    </div>
  );
}

function copyCanvas(src: HTMLCanvasElement): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = src.width;
  c.height = src.height;
  c.getContext('2d')!.drawImage(src, 0, 0);
  return c;
}

function toBlob(c: HTMLCanvasElement): Promise<Blob> {
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Could not export drawing'))), 'image/png'));
}
