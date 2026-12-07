import { useEffect, useState } from 'react';
import { onSticker, type StickerDef } from '.';
import { playSound, speak } from '../feedback';
import './progress.css';

/** "You got a sticker!" pop-up. Mounted once by the activity host. */
export function StickerPop() {
  const [sticker, setSticker] = useState<StickerDef | null>(null);

  useEffect(
    () =>
      onSticker((s) => {
        setSticker(s);
        playSound('pop');
        speak(`You got a sticker! ${s.name}!`);
      }),
    [],
  );

  useEffect(() => {
    if (!sticker) return;
    const t = setTimeout(() => setSticker(null), 4000);
    return () => clearTimeout(t);
  }, [sticker]);

  if (!sticker) return null;
  return (
    <button type="button" className="sticker-pop" onClick={() => setSticker(null)} aria-label={`New sticker: ${sticker.name}. Tap to close`}>
      <span className="sticker-pop__card">
        <span className="sticker-pop__emoji" aria-hidden>
          {sticker.emoji}
        </span>
        <span className="sticker-pop__label">New sticker!</span>
      </span>
    </button>
  );
}
