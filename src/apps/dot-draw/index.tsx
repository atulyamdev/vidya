import { useState } from 'react';
import type { ActivityProps } from '../types';
import { imageUrl, useLibrary, type LibraryImage } from '../../kit/library';
import { playSound, speak } from '../../kit/feedback';
import { DrawScreen } from './DrawScreen';
import './dot-draw.css';

/** Dot & Draw: pick a picture, join the dots, colour it in. */
export default function DotDraw(_: ActivityProps) {
  const [picked, setPicked] = useState<LibraryImage | null>(null);
  if (picked) return <DrawScreen image={picked} onPictures={() => setPicked(null)} />;
  return (
    <Picker
      onPick={(img) => {
        playSound('pop');
        speak(img.title);
        setPicked(img);
      }}
    />
  );
}

function Picker({ onPick }: { onPick: (img: LibraryImage) => void }) {
  const groups = useLibrary();
  return (
    <div className="dd-picker">
      <header className="dd-picker__head">
        <h1>
          <span aria-hidden>✏️</span> Pick a picture
        </h1>
      </header>
      <div className="scroll">
        {!groups ? (
          <div className="center">
            <div className="spinner" />
          </div>
        ) : (
          groups.map((g) => (
            <section key={g.id} className="dd-picker__group">
              <h2>
                <span aria-hidden>{g.emoji}</span> {g.title}
              </h2>
              <div className="dd-picker__grid">
                {g.images.map((img) => (
                  <button key={img.id} type="button" className="dd-card" onClick={() => onPick(img)}>
                    <img src={imageUrl(img)} alt="" draggable={false} />
                    <span>{img.title}</span>
                  </button>
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
