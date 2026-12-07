import { useEffect, useMemo, useRef, useState } from 'react';
import type { ActivityProps } from '../types';
import { STICKER_PAGES, stickerCounts, useProgress, type StickerDef } from '../../kit/progress';
import { activityStore } from '../../kit/storage';
import { playSound, speak } from '../../kit/feedback';
import './stickers.css';

const store = activityStore('stickers');

/** Sticker book: every sticker earned by finishing games, page by page. */
export default function Stickers(_: ActivityProps) {
  const progress = useProgress();
  const [pageId, setPageId] = useState(STICKER_PAGES[0].id);
  const [lastSeen, setLastSeen] = useState<number | null>(null);
  const [bounce, setBounce] = useState<string | null>(null);
  const seenSaved = useRef(false);

  // Stickers earned since the book was last opened get a "new" glow.
  useEffect(() => {
    store.get<number>('lastSeen').then((t) => setLastSeen(t ?? 0));
  }, []);
  useEffect(() => {
    if (lastSeen === null || seenSaved.current) return;
    seenSaved.current = true;
    void store.set('lastSeen', Date.now());
  }, [lastSeen]);

  const counts = useMemo(() => stickerCounts(progress?.stickers ?? []), [progress]);
  const fresh = useMemo(
    () => new Set((progress?.stickers ?? []).filter((s) => lastSeen !== null && s.t > lastSeen).map((s) => s.id)),
    [progress, lastSeen],
  );

  // Open on the page with the newest sticker.
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current || !progress || lastSeen === null) return;
    opened.current = true;
    const newest = [...progress.stickers].reverse().find((s) => s.t > lastSeen);
    if (newest) setPageId(newest.id.split(':')[0]);
  }, [progress, lastSeen]);

  if (!progress) return <div className="center"><div className="spinner" /></div>;

  const page = STICKER_PAGES.find((p) => p.id === pageId) ?? STICKER_PAGES[0];
  const total = STICKER_PAGES.reduce((n, p) => n + p.stickers.length, 0);
  const owned = counts.size;

  const tap = (s: StickerDef) => {
    if (counts.has(s.id)) {
      playSound('pop');
      speak(s.name);
      setBounce(s.id);
      setTimeout(() => setBounce(null), 600);
    } else {
      playSound('tap');
      speak('Finish a game to find this sticker!');
    }
  };

  return (
    <div className="stk">
      <header className="stk__head">
        <h1>
          <span aria-hidden>📒</span> My stickers
        </h1>
        <span className="stk__count" aria-label={`${owned} of ${total} stickers`}>
          ⭐ {owned} / {total}
        </span>
      </header>
      <nav className="stk__tabs" aria-label="Sticker pages">
        {STICKER_PAGES.map((p) => {
          const have = p.stickers.filter((s) => counts.has(s.id)).length;
          const hasNew = p.stickers.some((s) => fresh.has(s.id));
          return (
            <button
              key={p.id}
              type="button"
              className={`stk-tab ${p.id === page.id ? 'is-on' : ''}`}
              onClick={() => {
                playSound('flip');
                speak(p.title);
                setPageId(p.id);
              }}
              aria-label={`${p.title}: ${have} of ${p.stickers.length}`}
            >
              <span aria-hidden className="stk-tab__emoji">{p.emoji}</span>
              <span className="stk-tab__n">
                {have}/{p.stickers.length}
              </span>
              {hasNew && <span className="stk-tab__new" aria-hidden />}
            </button>
          );
        })}
      </nav>
      <div className="scroll">
        <div className="stk__page" key={page.id}>
          {page.stickers.map((s) => {
            const n = counts.get(s.id) ?? 0;
            return (
              <button
                key={s.id}
                type="button"
                className={`stk-slot ${n ? 'is-owned' : ''} ${fresh.has(s.id) ? 'is-new' : ''} ${bounce === s.id ? 'is-bouncing' : ''}`}
                onClick={() => tap(s)}
                aria-label={n ? s.name : 'Not found yet'}
              >
                <span className="stk-slot__emoji" aria-hidden>
                  {s.emoji}
                </span>
                {n > 1 && <span className="stk-slot__times">×{n}</span>}
              </button>
            );
          })}
        </div>
        {owned === 0 && (
          <p className="stk__hint">
            <span aria-hidden>🎮 → ⭐</span>
            <br />
            Finish a game to get your first sticker!
          </p>
        )}
      </div>
    </div>
  );
}
