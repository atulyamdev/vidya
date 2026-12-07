import { useEffect, useRef, useState } from 'react';
import type { ActivityProps } from '../types';
import { confetti, playSound, speak } from '../../kit/feedback';
import { recordFinish } from '../../kit/progress';
import { BigButton, IconButton } from '../../kit/ui';
import { PicturesIcon, SpeakerIcon } from '../../kit/ui/icons';
import { shuffle } from '../../kit/random';
import { SCENES, type Scene } from './scenes';
import '../../kit/library/picker.css';
import './label-it.css';

const sceneUrl = (s: Scene) => `${import.meta.env.BASE_URL}labels/${s.file}`;

/** Label It: drag each word onto the right part of the picture. */
export default function LabelIt(_: ActivityProps) {
  const [scene, setScene] = useState<Scene | null>(null);
  if (scene) return <Game key={scene.id} scene={scene} onBack={() => setScene(null)} />;
  return (
    <div className="picker">
      <header className="picker__head">
        <h1>
          <span aria-hidden>🏷️</span> Label it
        </h1>
      </header>
      <div className="scroll">
        <div className="topic__grid">
          {SCENES.map((s) => (
            <button
              key={s.id}
              type="button"
              className="topic-card"
              onClick={() => {
                playSound('pop');
                speak(s.title);
                setScene(s);
              }}
            >
              <img className="label-card__img" src={sceneUrl(s)} alt="" draggable={false} />
              <span className="topic-card__title">
                <span aria-hidden>{s.emoji}</span> {s.title}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Game({ scene, onBack }: { scene: Scene; onBack: () => void }) {
  const [bank, setBank] = useState(() => shuffle(scene.targets.map((t) => t.label)));
  const [filled, setFilled] = useState<Set<string>>(new Set());
  const [drag, setDrag] = useState<{ label: string; x: number; y: number } | null>(null);
  const [hot, setHot] = useState<string | null>(null);
  const [shake, setShake] = useState<string | null>(null);
  const slotRefs = useRef(new Map<string, HTMLElement>());
  const start = useRef<{ id: number; label: string; x0: number; y0: number; moved: boolean } | null>(null);
  const done = filled.size === scene.targets.length;

  useEffect(() => {
    const t = setTimeout(() => speak(scene.intro), 300);
    return () => clearTimeout(t);
  }, [scene]);

  useEffect(() => {
    if (!done) return;
    confetti();
    playSound('cheer');
    speak('You labelled everything!');
    void recordFinish('label-it', { item: scene.id, title: scene.title });
  }, [done, scene.id, scene.title]);

  const slotAt = (x: number, y: number) => {
    for (const [label, el] of slotRefs.current) {
      if (filled.has(label)) continue;
      const r = el.getBoundingClientRect();
      if (x >= r.left - 18 && x <= r.right + 18 && y >= r.top - 18 && y <= r.bottom + 18) return label;
    }
    return null;
  };

  const place = (word: string, slot: string) => {
    if (word === slot) {
      playSound('pop');
      speak(word);
      setFilled((f) => new Set(f).add(word));
      setBank((b) => b.filter((w) => w !== word));
    } else {
      playSound('oops');
      speak(`Not there. Try another place for ${word}!`);
      setShake(word);
      setTimeout(() => setShake(null), 450);
    }
  };

  const down = (label: string) => (e: React.PointerEvent<HTMLButtonElement>) => {
    if (start.current) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* synthetic events */
    }
    start.current = { id: e.pointerId, label, x0: e.clientX, y0: e.clientY, moved: false };
  };
  const move = (e: React.PointerEvent<HTMLButtonElement>) => {
    const s = start.current;
    if (!s || s.id !== e.pointerId) return;
    if (!s.moved && Math.hypot(e.clientX - s.x0, e.clientY - s.y0) < 10) return;
    s.moved = true;
    setDrag({ label: s.label, x: e.clientX, y: e.clientY });
    setHot(slotAt(e.clientX, e.clientY));
  };
  const up = (e: React.PointerEvent<HTMLButtonElement>) => {
    const s = start.current;
    if (!s || s.id !== e.pointerId) return;
    start.current = null;
    setDrag(null);
    setHot(null);
    if (!s.moved) {
      speak(s.label);
      return;
    }
    const slot = slotAt(e.clientX, e.clientY);
    if (slot) place(s.label, slot);
  };

  const again = () => {
    playSound('pop');
    setBank(shuffle(scene.targets.map((t) => t.label)));
    setFilled(new Set());
  };

  const pct = (v: number, of: number) => `${(v / of) * 100}%`;

  return (
    <div className={`lbl ${scene.w / scene.h > 1.8 ? 'lbl--wide' : ''}`}>
      <div className="lbl__top">
        <div className="lbl__prompt">
          <IconButton label="Say it again" className="lbl__say" onClick={() => speak(scene.intro)}>
            <SpeakerIcon />
          </IconButton>
          <span>
            <span aria-hidden>{scene.emoji}</span> {scene.title}
          </span>
        </div>
      </div>
      <div className="lbl__stage-wrap">
        <div className="lbl__stage" style={{ ['--aspect' as string]: scene.w / scene.h }}>
          <img src={sceneUrl(scene)} alt="" draggable={false} />
          <svg className="lbl__lines" viewBox={`0 0 ${scene.w} ${scene.h}`} preserveAspectRatio="none" aria-hidden>
            {scene.targets.map((t) => (
              <g key={t.label} className={filled.has(t.label) ? 'is-filled' : ''}>
                <line x1={t.sx} y1={t.sy} x2={t.x} y2={t.y} />
                <circle cx={t.x} cy={t.y} r={7} />
              </g>
            ))}
          </svg>
          {scene.targets.map((t) => {
            const isFilled = filled.has(t.label);
            return (
              <button
                key={t.label}
                type="button"
                ref={(el) => {
                  if (el) slotRefs.current.set(t.label, el);
                  else slotRefs.current.delete(t.label);
                }}
                className={`lbl-slot ${isFilled ? 'is-filled' : ''} ${hot === t.label ? 'is-hot' : ''}`}
                style={{ left: pct(t.sx, scene.w), top: pct(t.sy, scene.h) }}
                onClick={() => isFilled && speak(t.label)}
                aria-label={isFilled ? t.label : 'Empty label'}
              >
                {isFilled ? t.label : ''}
              </button>
            );
          })}
        </div>
      </div>
      <div className="lbl__bank">
        {bank.map((w) => (
          <button
            key={w}
            type="button"
            className={`lbl-chip ${drag?.label === w ? 'is-lifted' : ''} ${shake === w ? 'is-shaking' : ''}`}
            onPointerDown={down(w)}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
          >
            {w}
          </button>
        ))}
        {done && (
          <div className="done-inline done-inline--column">
            <BigButton onClick={again}>Play again</BigButton>
            <BigButton variant="secondary" onClick={onBack}>
              Something else
            </BigButton>
          </div>
        )}
      </div>
      {drag && (
        <div className="lbl-chip lbl-chip--drag" style={{ left: drag.x, top: drag.y }} aria-hidden>
          {drag.label}
        </div>
      )}
      <aside className="lbl__side">
        <IconButton label="Pick another picture" onClick={onBack}>
          <PicturesIcon />
        </IconButton>
      </aside>
    </div>
  );
}
