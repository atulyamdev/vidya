import { useEffect, useRef, useState } from 'react';
import type { ActivityProps } from '../types';
import { confetti, playSound, speak } from '../../kit/feedback';
import { recordFinish } from '../../kit/progress';
import { BigButton, IconButton } from '../../kit/ui';
import { SpeakerIcon } from '../../kit/ui/icons';
import { Stars } from '../../kit/ui/Stars';
import { sample, shuffle } from '../../kit/random';
import './opposites.css';

type Word = [word: string, emoji: string];
const PAIRS: [Word, Word][] = [
  [['big', '🐘'], ['small', '🐭']],
  [['hot', '🔥'], ['cold', '🧊']],
  [['day', '☀️'], ['night', '🌙']],
  [['happy', '😀'], ['sad', '😢']],
  [['fast', '🐆'], ['slow', '🐢']],
  [['up', '⬆️'], ['down', '⬇️']],
  [['full', '🔋'], ['empty', '🪫']],
  [['open', '📖'], ['closed', '📕']],
  [['wet', '💦'], ['dry', '🏜️']],
  [['loud', '📢'], ['quiet', '🤫']],
  [['awake', '🤩'], ['asleep', '😴']],
  [['tall', '🦒'], ['short', '🐧']],
  [['heavy', '🏋️'], ['light', '🪶']],
  [['old', '👴'], ['young', '👶']],
  [['stop', '🛑'], ['go', '🟢']],
  [['left', '👈'], ['right', '👉']],
];
const ROUND = 8;

interface Q {
  from: Word;
  to: Word;
  choices: Word[];
}

function makeRound(): Q[] {
  return sample(PAIRS, ROUND).map((pair) => {
    const [from, to] = Math.random() < 0.5 ? pair : [pair[1], pair[0]];
    const others = PAIRS.filter((p) => p !== pair).map((p) => p[Math.floor(Math.random() * 2)]);
    return { from, to, choices: shuffle([to, ...sample(others, 2)]) };
  });
}

/** Opposites: see a word and its picture, then find its opposite. */
export default function Opposites({ exit }: ActivityProps) {
  const [qs, setQs] = useState(makeRound);
  const [i, setI] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [wrong, setWrong] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  const timer = useRef(0);
  const finished = i >= qs.length;
  const q = qs[Math.min(i, qs.length - 1)];

  const ask = () => speak(`${q.from[0]}. What is the opposite of ${q.from[0]}?`);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (finished) {
      confetti();
      playSound('cheer');
      speak('Brilliant! You know your opposites!');
      void recordFinish('opposites', { item: 'opposites', title: `Opposites (${results.filter(Boolean).length}/${ROUND} first try)` });
      return;
    }
    const t = setTimeout(ask, 350);
    return () => clearTimeout(t);
  }, [i, qs, finished]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (w: Word) => {
    if (right || finished) return;
    if (w === q.to) {
      setRight(true);
      playSound('pop');
      speak(`Yes! ${q.from[0]} and ${q.to[0]} are opposites!`);
      setResults((r) => [...r, wrong.length === 0]);
      timer.current = window.setTimeout(() => {
        setRight(false);
        setWrong([]);
        setI((v) => v + 1);
      }, 2400);
    } else {
      setWrong((ws) => (ws.includes(w[0]) ? ws : [...ws, w[0]]));
      playSound('oops');
      speak(`That's ${w[0]}. Try again!`);
    }
  };

  return (
    <div className="quiz opp">
      {!finished ? (
        <>
          <div className="quiz__ask">
            <button type="button" className="opp__card" onClick={ask} aria-label={`${q.from[0]}. Tap to hear it again`}>
              <span className="opp__emoji" aria-hidden>{q.from[1]}</span>
              <span className="opp__word">{q.from[0]}</span>
            </button>
            <span className="opp__arrow" aria-hidden>↔️</span>
            <div className={`opp__card opp__card--gap ${right ? 'is-right' : ''}`} aria-live="polite">
              {right ? (
                <>
                  <span className="opp__emoji" aria-hidden>{q.to[1]}</span>
                  <span className="opp__word">{q.to[0]}</span>
                </>
              ) : (
                <span className="opp__q">?</span>
              )}
            </div>
          </div>
          <div className="quiz__choices">
            {q.choices.map((w) => (
              <button
                key={`${i}-${w[0]}`}
                type="button"
                className={`quiz__choice ${wrong.includes(w[0]) ? 'is-wrong' : ''} ${right && w === q.to ? 'is-right' : ''}`}
                onClick={() => choose(w)}
              >
                <span className="quiz__choice-emoji" aria-hidden>{w[1]}</span>
                {w[0]}
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="quiz__end" />
      )}
      <Stars total={qs.length} results={results} current={i} big={finished} />
      <aside className="quiz__side">
        <IconButton label="Say it again" onClick={() => !finished && ask()}>
          <SpeakerIcon />
        </IconButton>
      </aside>
      {finished && (
        <div className="done-bar">
          <BigButton
            onClick={() => {
              playSound('pop');
              setQs(makeRound());
              setResults([]);
              setI(0);
            }}
          >
            Play again
          </BigButton>
          <BigButton variant="secondary" onClick={exit}>
            Something else
          </BigButton>
        </div>
      )}
    </div>
  );
}
