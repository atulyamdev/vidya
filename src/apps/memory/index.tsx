import { useEffect, useRef, useState } from 'react';
import type { ActivityProps } from '../types';
import { imageUrl, useLibrary, type LibraryGroup, type LibraryImage } from '../../kit/library';
import { TopicPicker, everythingGroup } from '../../kit/library/TopicPicker';
import { confetti, playSound, speak } from '../../kit/feedback';
import { recordFinish } from '../../kit/progress';
import { BigButton, IconButton } from '../../kit/ui';
import { PicturesIcon } from '../../kit/ui/icons';
import { sample, shuffle } from '../../kit/random';
import './memory.css';

const SIZES = [3, 6, 8];
/** Columns × rows for each number of cards, landscape first. */
const GRID: Record<number, [number, number]> = { 6: [3, 2], 12: [4, 3], 16: [4, 4] };

/** Memory Match: flip two cards, find the pairs. Every flip says the picture's name. */
export default function Memory(_: ActivityProps) {
  const library = useLibrary();
  const [topic, setTopic] = useState<LibraryGroup | null>(null);
  const [pairs, setPairs] = useState<number | null>(null);

  if (topic && pairs) {
    return <Game topic={topic} pairs={pairs} onTopic={() => { setTopic(null); setPairs(null); }} onSize={() => setPairs(null)} />;
  }
  if (topic) {
    return (
      <div className="mem-size">
        <h1>
          <span aria-hidden>{topic.emoji}</span> How many cards?
        </h1>
        <div className="mem-size__options">
          {SIZES.filter((n) => n <= topic.images.length).map((n) => (
            <button
              key={n}
              type="button"
              className="mem-size__btn"
              aria-label={`${n * 2} cards`}
              onClick={() => {
                playSound('pop');
                speak(`${n * 2} cards`);
                setPairs(n);
              }}
            >
              <span className="mem-size__backs" style={{ ['--cols' as string]: GRID[n * 2][0] }} aria-hidden>
                {Array.from({ length: n * 2 }, (_, i) => (
                  <span key={i} />
                ))}
              </span>
              <span className="mem-size__label">{n * 2}</span>
            </button>
          ))}
        </div>
        <IconButton label="Pick another topic" onClick={() => setTopic(null)}>
          <PicturesIcon />
        </IconButton>
      </div>
    );
  }
  return <TopicPicker title="Memory match" emoji="🃏" minImages={3} onPick={setTopic} extra={everythingGroup(library)} />;
}

interface Card {
  key: number;
  image: LibraryImage;
  matched: boolean;
}

function deal(topic: LibraryGroup, pairs: number): Card[] {
  const chosen = sample(topic.images, pairs);
  return shuffle([...chosen, ...chosen]).map((image, key) => ({ key, image, matched: false }));
}

function Game({ topic, pairs, onTopic, onSize }: { topic: LibraryGroup; pairs: number; onTopic: () => void; onSize: () => void }) {
  const [cards, setCards] = useState(() => deal(topic, pairs));
  const [open, setOpen] = useState<number[]>([]);
  const timer = useRef<number>(undefined);
  const done = cards.every((c) => c.matched);
  const [cols, rows] = GRID[pairs * 2];

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => {
      confetti();
      playSound('cheer');
      speak('You found them all!');
      void recordFinish('memory', { item: `${topic.id}#${pairs}`, title: `${topic.title} (${pairs * 2} cards)` });
    }, 500);
    return () => clearTimeout(t);
  }, [done]);

  // Kept in a ref too, so two quick taps (two fingers) never read stale state.
  const openRef = useRef<number[]>([]);
  const show = (next: number[]) => {
    openRef.current = next;
    setOpen(next);
  };

  const flip = (i: number) => {
    const card = cards[i];
    const now = openRef.current;
    if (card.matched || now.includes(i)) return;
    // A third tap while two cards are showing turns them back straight away.
    const showing = now.length >= 2 ? [] : now;
    clearTimeout(timer.current);
    const next = [...showing, i];
    show(next);
    playSound('flip');
    speak(card.image.title);
    if (next.length === 2) {
      const [a, b] = next;
      if (cards[a].image.id === cards[b].image.id) {
        timer.current = window.setTimeout(() => {
          setCards((cs) => cs.map((c, j) => (j === a || j === b ? { ...c, matched: true } : c)));
          show([]);
          playSound('pop');
        }, 450);
      } else {
        timer.current = window.setTimeout(() => show([]), 1400);
      }
    }
  };

  const restart = () => {
    playSound('pop');
    show([]);
    setCards(deal(topic, pairs));
  };

  return (
    <div className="mem">
      <div className="mem__board-wrap">
        <div
          className="mem__board"
          style={{ ['--cols' as string]: cols, ['--rows' as string]: rows }}
        >
          {cards.map((c, i) => {
            const up = c.matched || open.includes(i);
            return (
              <button
                key={c.key}
                type="button"
                className={`mem-card ${up ? 'is-up' : ''} ${c.matched ? 'is-matched' : ''}`}
                aria-label={up ? c.image.title : 'Hidden card'}
                onClick={() => flip(i)}
              >
                <span className="mem-card__inner">
                  <span className="mem-card__back" aria-hidden />
                  <span className="mem-card__front">
                    <img src={imageUrl(c.image)} alt="" draggable={false} />
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <aside className="mem__side">
        <IconButton label="Pick another topic" onClick={onTopic}>
          <PicturesIcon />
        </IconButton>
        <IconButton label="Change number of cards" onClick={onSize}>
          <span aria-hidden style={{ fontSize: '1.8rem' }}>🃏</span>
        </IconButton>
      </aside>
      {done && (
        <div className="done-bar">
          <BigButton onClick={restart}>Play again</BigButton>
          <BigButton variant="secondary" onClick={onTopic}>
            New topic
          </BigButton>
        </div>
      )}
    </div>
  );
}
