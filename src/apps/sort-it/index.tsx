import { useEffect, useMemo, useRef, useState } from 'react';
import type { ActivityProps } from '../types';
import { imageUrl, useLibrary, type LibraryImage } from '../../kit/library';
import { confetti, playSound, speak } from '../../kit/feedback';
import { recordFinish } from '../../kit/progress';
import { BigButton, IconButton } from '../../kit/ui';
import { PicturesIcon, SpeakerIcon } from '../../kit/ui/icons';
import { sample, shuffle } from '../../kit/random';
import { SORTS, type SortDef } from './sorts';
import '../../kit/library/picker.css';
import './sort-it.css';

const PER_BIN = 4;

/** Sort It: drag each picture into the right group. */
export default function SortIt(_: ActivityProps) {
  const library = useLibrary();
  const [sort, setSort] = useState<SortDef | null>(null);
  const byId = useMemo(() => new Map(library?.flatMap((g) => g.images).map((i) => [i.id, i])), [library]);

  if (!library) return <div className="center"><div className="spinner" /></div>;
  if (sort) return <Game key={sort.id} sort={sort} byId={byId} onBack={() => setSort(null)} />;

  return (
    <div className="picker">
      <header className="picker__head">
        <h1>
          <span aria-hidden>🗂️</span> Sort it
        </h1>
      </header>
      <div className="scroll">
        <div className="topic__grid">
          {SORTS.map((s) => (
            <button
              key={s.id}
              type="button"
              className="topic-card sort-card"
              onClick={() => {
                playSound('pop');
                setSort(s);
              }}
            >
              <span className="sort-card__bins" aria-hidden>
                {s.bins.map((b) => (
                  <span key={b.label}>
                    <span className="sort-card__emoji">{b.emoji}</span>
                    {b.items.slice(0, 2).map((id) => {
                      const img = byId.get(`pack:${id}`);
                      return img ? <img key={id} src={imageUrl(img)} alt="" draggable={false} /> : null;
                    })}
                  </span>
                ))}
              </span>
              <span className="topic-card__title">{s.title}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

interface Item {
  image: LibraryImage;
  bin: number;
}

function deal(sort: SortDef, byId: Map<string, LibraryImage>): Item[] {
  const items = sort.bins.flatMap((b, bin) =>
    sample(b.items, PER_BIN)
      .map((id) => byId.get(`pack:${id}`))
      .filter((image): image is LibraryImage => !!image)
      .map((image) => ({ image, bin })),
  );
  return shuffle(items);
}

function Game({ sort, byId, onBack }: { sort: SortDef; byId: Map<string, LibraryImage>; onBack: () => void }) {
  const [items, setItems] = useState(() => deal(sort, byId));
  const [step, setStep] = useState(0);
  const [placed, setPlaced] = useState<LibraryImage[][]>(() => sort.bins.map(() => []));
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const [shake, setShake] = useState(0);
  const [hot, setHot] = useState<number | null>(null);
  const start = useRef<{ id: number; dx: number; dy: number; x0: number; y0: number; moved: boolean } | null>(null);
  const binRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const cardRef = useRef<HTMLDivElement>(null);
  const current = items[step];
  const finished = step >= items.length;

  const intro = () => speak(`${sort.question} ${sort.bins.map((b) => b.label).join('… or ')}?`);

  useEffect(() => {
    const t = setTimeout(intro, 300);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!finished) return;
    confetti();
    playSound('cheer');
    speak('All sorted! Well done!');
    void recordFinish('sort-it', { item: sort.id, title: sort.title });
  }, [finished, sort.id, sort.title]);

  const binAt = (x: number, y: number) =>
    binRefs.current.findIndex((el) => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return x >= r.left - 20 && x <= r.right + 20 && y >= r.top - 20 && y <= r.bottom + 20;
    });

  const drop = (bin: number) => {
    if (!current) return;
    if (bin === current.bin) {
      playSound('pop');
      speak(`${current.image.title}! ${sort.bins[bin].label}.`);
      setPlaced((p) => p.map((list, i) => (i === bin ? [...list, current.image] : list)));
      setShake(0);
      setStep((s) => s + 1);
    } else {
      playSound('oops');
      speak(`Hmm… not ${sort.bins[bin].label}. Try again!`);
      setShake((n) => n + 1);
    }
  };

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (start.current) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* synthetic events */
    }
    const r = cardRef.current!.getBoundingClientRect();
    start.current = { id: e.pointerId, dx: e.clientX - r.left - r.width / 2, dy: e.clientY - r.top - r.height / 2, x0: e.clientX, y0: e.clientY, moved: false };
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = start.current;
    if (!s || s.id !== e.pointerId) return;
    if (!s.moved && Math.hypot(e.clientX - s.x0, e.clientY - s.y0) < 10) return;
    s.moved = true;
    setDrag({ x: e.clientX - s.dx, y: e.clientY - s.dy });
    const b = binAt(e.clientX, e.clientY);
    setHot(b >= 0 ? b : null);
  };
  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = start.current;
    if (!s || s.id !== e.pointerId) return;
    start.current = null;
    setDrag(null);
    setHot(null);
    if (!s.moved) {
      speak(current.image.title);
      return;
    }
    const b = binAt(e.clientX, e.clientY);
    if (b >= 0) drop(b);
  };

  const again = () => {
    playSound('pop');
    setItems(deal(sort, byId));
    setPlaced(sort.bins.map(() => []));
    setStep(0);
  };

  return (
    <div className="sort">
      <div className="sort__main">
        <div className="sort__prompt">
          <IconButton label="Say it again" className="sort__say" onClick={intro}>
            <SpeakerIcon />
          </IconButton>
          <span>{sort.title}</span>
        </div>
        <div className="sort__deck">
          {current && (
            <div
              key={`${step}-${shake}`}
              ref={cardRef}
              className={`sort-item ${drag ? 'is-dragging' : ''} ${shake ? 'is-shaking' : ''}`}
              style={drag ? { position: 'fixed', left: drag.x, top: drag.y, transform: 'translate(-50%, -50%) scale(1.05)' } : undefined}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              role="img"
              aria-label={current.image.title}
            >
              <img src={imageUrl(current.image)} alt="" draggable={false} />
              <span>{current.image.title}</span>
            </div>
          )}
          {!finished && drag && <div className="sort-item sort-item--ghost" aria-hidden />}
          {!finished && <span className="sort__left" aria-hidden>{items.length - step}</span>}
          {finished && (
            <div className="done-inline">
              <BigButton onClick={again}>Play again</BigButton>
              <BigButton variant="secondary" onClick={onBack}>
                Something else
              </BigButton>
            </div>
          )}
        </div>
        <div className="sort__bins" style={{ ['--bins' as string]: sort.bins.length }}>
          {sort.bins.map((b, i) => (
            <button
              key={b.label}
              ref={(el) => {
                binRefs.current[i] = el;
              }}
              type="button"
              className={`sort-bin ${hot === i ? 'is-hot' : ''}`}
              onClick={() => (finished ? speak(b.label) : drop(i))}
              aria-label={`${b.label}: put it here`}
            >
              <span className="sort-bin__head">
                <span aria-hidden className="sort-bin__emoji">{b.emoji}</span>
                {b.label}
              </span>
              <span className="sort-bin__items" aria-hidden>
                {placed[i].map((img) => (
                  <img key={img.id} src={imageUrl(img)} alt="" draggable={false} />
                ))}
              </span>
            </button>
          ))}
        </div>
      </div>
      <aside className="sort__side">
        <IconButton label="Pick another game" onClick={onBack}>
          <PicturesIcon />
        </IconButton>
      </aside>
    </div>
  );
}
