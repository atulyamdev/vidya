import { useEffect, useRef, useState } from 'react';
import type { ActivityProps } from '../types';
import { imageUrl, loadImageElement, type LibraryImage } from '../../kit/library';
import { PicturePicker } from '../../kit/library/PicturePicker';
import { confetti, playSound, speak } from '../../kit/feedback';
import { recordFinish } from '../../kit/progress';
import { BigButton, IconButton } from '../../kit/ui';
import { PicturesIcon } from '../../kit/ui/icons';
import { SIZE, makePair, type DiffPair } from './make';
import './spot-diff.css';

/** Spot the difference: two copies of a picture; find what changed. */
export default function SpotDiff(_: ActivityProps) {
  const [picked, setPicked] = useState<LibraryImage | null>(null);
  const [count, setCount] = useState<number | null>(null);

  if (picked && count) return <Game key={`${picked.id}-${count}`} image={picked} count={count} onPictures={() => { setPicked(null); setCount(null); }} />;
  if (picked) {
    return (
      <div className="spot-size">
        <h1>
          <span aria-hidden>🔎</span> How many differences?
        </h1>
        <div className="spot-size__options">
          {[3, 5].map((n) => (
            <button
              key={n}
              type="button"
              className="spot-size__btn"
              onClick={() => {
                playSound('pop');
                speak(`${n} differences`);
                setCount(n);
              }}
            >
              <span aria-hidden className="spot-size__eyes">{'👀'.repeat(n === 3 ? 1 : 2)}</span>
              <span className="spot-size__n">{n}</span>
            </button>
          ))}
        </div>
        <IconButton label="Pick another picture" onClick={() => setPicked(null)}>
          <PicturesIcon />
        </IconButton>
      </div>
    );
  }
  return <PicturePicker title="Spot the difference" emoji="🔎" onPick={setPicked} />;
}

function Game({ image, count, onPictures }: { image: LibraryImage; count: number; onPictures: () => void }) {
  const [pair, setPair] = useState<DiffPair | null>(null);
  const [found, setFound] = useState<number[]>([]);
  const [misses, setMisses] = useState<{ id: number; side: 0 | 1; x: number; y: number }[]>([]);
  const [hint, setHint] = useState<number | null>(null);
  const [round, setRound] = useState(0);
  const leftHost = useRef<HTMLDivElement>(null);
  const rightHost = useRef<HTMLDivElement>(null);
  const missId = useRef(0);
  const done = !!pair && found.length === pair.diffs.length;

  useEffect(() => {
    let alive = true;
    loadImageElement(imageUrl(image)).then((el) => {
      if (!alive) return;
      setPair(makePair(el, count));
      setFound([]);
      setHint(null);
    });
    return () => {
      alive = false;
    };
  }, [image, count, round]);

  useEffect(() => {
    if (!pair) return;
    for (const [host, canvas] of [
      [leftHost.current, pair.left],
      [rightHost.current, pair.right],
    ] as const) {
      if (!host) continue;
      canvas.className = 'spot__canvas';
      host.replaceChildren(canvas);
    }
    const t = setTimeout(() => speak(`Can you find ${pair.diffs.length} differences?`), 300);
    return () => clearTimeout(t);
  }, [pair]);

  useEffect(() => {
    if (!done) return;
    confetti();
    playSound('cheer');
    speak('You found them all! Great looking!');
    void recordFinish('spot-diff', { item: image.id, title: image.title });
  }, [done, image.id, image.title]);

  const tap = (side: 0 | 1) => (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pair || done) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * SIZE;
    const y = ((e.clientY - r.top) / r.height) * SIZE;
    const i = pair.diffs.findIndex((d, j) => !found.includes(j) && Math.hypot(d.x - x, d.y - y) < 62);
    if (i >= 0) {
      setFound((f) => [...f, i]);
      setHint(null);
      playSound('pop');
      const left = pair.diffs.length - found.length - 1;
      if (left > 0) speak(left === 1 ? 'Yes! One more!' : `Yes! ${left} more!`);
    } else {
      playSound('oops');
      const id = ++missId.current;
      setMisses((m) => [...m, { id, side, x, y }]);
      setTimeout(() => setMisses((m) => m.filter((v) => v.id !== id)), 700);
    }
  };

  const pct = (v: number) => `${(v / SIZE) * 100}%`;
  const marks = (side: 0 | 1) => (
    <>
      {pair?.diffs.map((d, i) =>
        found.includes(i) || hint === i ? (
          <span key={i} className={`spot__ring ${found.includes(i) ? 'is-found' : 'is-hint'}`} style={{ left: pct(d.x), top: pct(d.y) }} />
        ) : null,
      )}
      {misses
        .filter((m) => m.side === side)
        .map((m) => (
          <span key={m.id} className="spot__miss" style={{ left: pct(m.x), top: pct(m.y) }} aria-hidden>
            ✕
          </span>
        ))}
    </>
  );

  return (
    <div className="spot">
      <div className="spot__top">
        <div className="spot__score" aria-label={`${found.length} of ${pair?.diffs.length ?? count} found`}>
          {(pair?.diffs ?? Array.from({ length: count })).map((_, i) => (
            <span key={i} className={i < found.length ? 'is-on' : ''} aria-hidden>
              ★
            </span>
          ))}
        </div>
      </div>
      <div className="spot__pair">
        {[0, 1].map((side) => (
          <div key={side} className="spot__pic" onPointerDown={tap(side as 0 | 1)}>
            <div ref={side ? rightHost : leftHost} className="spot__host" />
            {marks(side as 0 | 1)}
          </div>
        ))}
      </div>
      <aside className="spot__side">
        <IconButton label="Pick another picture" onClick={onPictures}>
          <PicturesIcon />
        </IconButton>
        <IconButton
          label="Show me a hint"
          onClick={() => {
            if (!pair || done) return;
            const i = pair.diffs.findIndex((_, j) => !found.includes(j));
            setHint(i);
            playSound('tap');
            setTimeout(() => setHint((h) => (h === i ? null : h)), 2500);
          }}
        >
          <span aria-hidden style={{ fontSize: '1.8rem' }}>💡</span>
        </IconButton>
      </aside>
      {done && (
        <div className="done-bar">
          <BigButton
            onClick={() => {
              playSound('pop');
              setRound((r) => r + 1);
            }}
          >
            Play again
          </BigButton>
          <BigButton variant="secondary" onClick={onPictures}>
            New picture
          </BigButton>
        </div>
      )}
    </div>
  );
}
