import { useRef } from 'react';
import { IconButton } from '../ui';
import { CloseIcon } from '../ui/icons';
import { playSound } from '../feedback';

/** Twelve hues from light to dark, plus greys and skin tones: 72 big swatches. */
const HUES = [0, 25, 45, 60, 95, 140, 175, 205, 235, 275, 305, 330];
const LIGHTS = [85, 70, 55, 42, 30];

function hsl(h: number, s: number, l: number) {
  // Convert to hex so colours compare and store simply.
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const c = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(c * 255).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

const GRID: string[][] = LIGHTS.map((l) => HUES.map((h) => hsl(h, h === 45 || h === 60 ? 95 : 80, l)));
const GREYS = ['#FFFFFF', '#E0E0E0', '#BDBDBD', '#9E9E9E', '#757575', '#616161', '#424242', '#212121', '#000000', '#F5DEB3', '#C68642', '#8D5524'];

/** Full-screen colour chooser for small fingers, with a custom picker for grown-ups. */
export function ColorChooser({
  value,
  onPick,
  onClose,
}: {
  value: string;
  onPick: (hex: string) => void;
  onClose: () => void;
}) {
  const custom = useRef<HTMLInputElement>(null);
  const pick = (hex: string) => {
    playSound('pop');
    onPick(hex);
    onClose();
  };
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Choose a colour" onClick={onClose}>
      <div className="sheet chooser" onClick={(e) => e.stopPropagation()}>
        <IconButton label="Close" className="sheet__close" onClick={onClose}>
          <CloseIcon />
        </IconButton>
        <h2>
          <span aria-hidden>🌈</span> Pick a colour
        </h2>
        <div className="chooser__grid">
          {[...GRID, GREYS].flat().map((hex, i) => (
            <button
              key={`${hex}-${i}`}
              type="button"
              aria-label={hex}
              className={`chooser__swatch ${value.toUpperCase() === hex ? 'is-selected' : ''}`}
              style={{ background: hex }}
              onClick={() => pick(hex)}
            />
          ))}
        </div>
        <label className="chooser__custom">
          <input
            ref={custom}
            type="color"
            value={value}
            onChange={(e) => onPick(e.target.value.toUpperCase())}
          />
          <span>Make my own colour</span>
        </label>
      </div>
    </div>
  );
}
