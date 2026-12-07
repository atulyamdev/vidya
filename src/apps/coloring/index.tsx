import { useMemo, useState } from 'react';
import type { ActivityProps } from '../types';
import { dotSettings, type LibraryImage } from '../../kit/library';
import { PicturePicker } from '../../kit/library/PicturePicker';
import { PaintStudio } from '../../kit/canvas/PaintStudio';
import type { LayerPainter } from '../../kit/canvas/DrawingBoard';
import { strokeChains, useDotPicture, type DotPicture } from '../../kit/vision';

/** Colouring Book: the picture's lines stay on top; fill and paint underneath. */
export default function Coloring(_: ActivityProps) {
  const [picked, setPicked] = useState<LibraryImage | null>(null);
  if (picked) return <ColoringScreen key={picked.id} image={picked} onPictures={() => setPicked(null)} />;
  return <PicturePicker title="Colouring book" emoji="🖍️" onPick={setPicked} />;
}

function ColoringScreen({ image, onPictures }: { image: LibraryImage; onPictures: () => void }) {
  const settings = useMemo(() => dotSettings(image), [image]);
  const { pic, el, error } = useDotPicture(image, settings);
  const overlay = useMemo(() => (pic && el ? lineArt(pic, el) : undefined), [pic, el]);

  return (
    <PaintStudio
      activityId="coloring"
      workKey={image.id}
      title={image.title}
      imageId={image.id}
      aspect={pic?.aspect}
      overlay={overlay}
      error={error}
      defaultTool="fill"
      onPictures={onPictures}
    />
  );
}

/**
 * The colouring-page lines.
 * Drawings: the picture's own dark lines (crisp), with the white made see-through.
 * Photos: the traced outline, drawn as clean dark lines.
 * Either way the lines are also walls for the fill bucket.
 */
function lineArt(pic: DotPicture, el: HTMLImageElement): LayerPainter {
  if (pic.mode === 'edges') {
    return {
      draw: (ctx, w, h, scale) => {
        ctx.strokeStyle = '#2B2340';
        strokeChains(ctx, pic.guides, w, h, 3.5 * scale);
      },
      walls: (ctx, w, h, scale) => {
        ctx.strokeStyle = '#000';
        strokeChains(ctx, pic.guides, w, h, 3.5 * scale);
      },
    };
  }
  const ink = (w: number, h: number, wall: boolean) => {
    const c = new OffscreenCanvas(w, h);
    const x = c.getContext('2d', { willReadFrequently: true })!;
    x.fillStyle = '#fff';
    x.fillRect(0, 0, w, h);
    x.drawImage(el, 0, 0, w, h);
    const img = x.getImageData(0, 0, w, h);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      const a = wall ? (lum < 170 ? 255 : 0) : Math.max(0, Math.min(255, (235 - lum) * 1.6));
      d[i] = 0x2b;
      d[i + 1] = 0x23;
      d[i + 2] = 0x40;
      d[i + 3] = a;
    }
    x.putImageData(img, 0, 0);
    return c;
  };
  return {
    draw: (ctx, w, h) => ctx.drawImage(ink(w, h, false), 0, 0),
    walls: (ctx, w, h) => ctx.drawImage(ink(w, h, true), 0, 0),
  };
}
