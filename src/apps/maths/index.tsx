import { useEffect, useRef, useState } from 'react';
import type { ActivityProps } from '../types';
import { confetti, playSound, speak } from '../../kit/feedback';
import { recordFinish } from '../../kit/progress';
import { BigButton, IconButton } from '../../kit/ui';
import { PicturesIcon, SpeakerIcon } from '../../kit/ui/icons';
import { Stars } from '../../kit/ui/Stars';
import { shuffle } from '../../kit/random';
import './maths.css';

type Mode = 'add' | 'take';
const ROUND = 8;
const THINGS: [emoji: string, plural: string][] = [
  ['🍎', 'apples'], ['🐟', 'fish'], ['⭐', 'stars'], ['🎈', 'balloons'], ['🚗', 'cars'],
  ['🐤', 'chicks'], ['🍓', 'strawberries'], ['⚽', 'balls'], ['🌸', 'flowers'], ['🧁', 'cupcakes'],
];

interface Q {
  a: number;
  b: number;
  answer: number;
  thing: [string, string];
  choices: number[];
}

function makeQ(mode: Mode, max: number): Q {
  let a: number, b: number;
  if (mode === 'add') {
    a = 1 + Math.floor(Math.random() * (max - 1));
    b = 1 + Math.floor(Math.random() * (max - a));
  } else {
    a = 2 + Math.floor(Math.random() * (max - 1));
    b = 1 + Math.floor(Math.random() * (a - 1));
  }
  const answer = mode === 'add' ? a + b : a - b;
  const near = shuffle([-2, -1, 1, 2].map((d) => answer + d).filter((n) => n >= 0 && n <= max));
  return { a, b, answer, thing: THINGS[Math.floor(Math.random() * THINGS.length)], choices: [answer, ...near.slice(0, 2)].sort((x, y) => x - y) };
}

/** Maths: adding and taking away with pictures to count. */
export default function Maths(_: ActivityProps) {
  const [mode, setMode] = useState<Mode | null>(null);
  const [max, setMax] = useState<number | null>(null);

  if (mode && max) return <Game key={`${mode}-${max}`} mode={mode} max={max} onBack={() => setMax(null)} />;
  if (mode) {
    return (
      <div className="choose">
        <h1>{mode === 'add' ? '➕ Adding' : '➖ Taking away'}: how big?</h1>
        <div className="choose__options">
          {[5, 10].map((n) => (
            <button
              key={n}
              type="button"
              className="choose__btn"
              onClick={() => {
                playSound('pop');
                speak(`Numbers up to ${n}`);
                setMax(n);
              }}
            >
              <span className="choose__big">{n === 5 ? '🖐️' : '🖐️🖐️'}</span>
              Up to {n}
            </button>
          ))}
        </div>
        <IconButton label="Back" onClick={() => setMode(null)}>
          <PicturesIcon />
        </IconButton>
      </div>
    );
  }
  return (
    <div className="choose">
      <h1>🔢 Maths</h1>
      <div className="choose__options">
        <button type="button" className="choose__btn" onClick={() => { playSound('pop'); speak('Adding'); setMode('add'); }}>
          <span className="choose__big">🍎➕🍎</span>
          Adding
        </button>
        <button type="button" className="choose__btn" onClick={() => { playSound('pop'); speak('Taking away'); setMode('take'); }}>
          <span className="choose__big">🎈➖🎈</span>
          Taking away
        </button>
      </div>
    </div>
  );
}

function Game({ mode, max, onBack }: { mode: Mode; max: number; onBack: () => void }) {
  const [qs, setQs] = useState(() => Array.from({ length: ROUND }, () => makeQ(mode, max)));
  const [i, setI] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [wrong, setWrong] = useState<number[]>([]);
  const [right, setRight] = useState(false);
  const [counting, setCounting] = useState(-1);
  const timers = useRef<number[]>([]);
  const finished = i >= qs.length;
  const q = qs[Math.min(i, qs.length - 1)];

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const ask = () =>
    speak(
      mode === 'add'
        ? `${q.a} ${q.thing[1]}, and ${q.b} more. How many altogether?`
        : `${q.a} ${q.thing[1]}. ${q.b} go away. How many are left?`,
    );

  useEffect(() => {
    if (finished) {
      confetti();
      playSound('cheer');
      speak('Super maths!');
      void recordFinish('maths', { item: `${mode}-${max}`, title: `${mode === 'add' ? 'Adding' : 'Taking away'} up to ${max} (${results.filter(Boolean).length}/${ROUND} first try)` });
      return;
    }
    setCounting(-1);
    const t = setTimeout(ask, 350);
    return () => clearTimeout(t);
  }, [i, qs, finished]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Count the pictures that matter out loud, one by one. */
  const countAlong = () => {
    const n = q.answer;
    for (let k = 0; k < n; k++)
      later(() => {
        setCounting(k);
        speak(String(k + 1));
      }, 600 + k * 800);
    later(() => setCounting(-1), 600 + n * 800 + 400);
  };

  const choose = (n: number) => {
    if (right || finished) return;
    if (n === q.answer) {
      setRight(true);
      playSound('pop');
      speak(mode === 'add' ? `Yes! ${q.a} and ${q.b} make ${n}!` : `Yes! ${q.a} take away ${q.b} is ${n}!`);
      setResults((r) => [...r, wrong.length === 0]);
      later(() => {
        setRight(false);
        setWrong([]);
        setI((v) => v + 1);
      }, 2200);
    } else {
      setWrong((w) => (w.includes(n) ? w : [...w, n]));
      playSound('oops');
      speak("Let's count them together!");
      countAlong();
    }
  };

  // Every picture on screen, in counting order (for "take away", the ones left come first).
  const items =
    mode === 'add'
      ? [...Array(q.a).fill('a'), ...Array(q.b).fill('b')]
      : [...Array(q.a - q.b).fill('stay'), ...Array(q.b).fill('gone')];

  return (
    <div className="maths">
      {!finished ? (
        <>
          <div className="maths__sum" aria-label={`${q.a} ${mode === 'add' ? 'plus' : 'minus'} ${q.b}`}>
            {mode === 'add' ? (
              <>
                <Group things={items.slice(0, q.a).map((_, k) => k)} thing={q.thing[0]} counting={counting} n={q.a} />
                <span className="maths__op">+</span>
                <Group things={items.slice(q.a).map((_, k) => q.a + k)} thing={q.thing[0]} counting={counting} n={q.b} />
              </>
            ) : (
              <>
                <div className="maths__group maths__group--take">
                  <div className="maths__things">
                    {items.map((kind, k) => (
                      <span key={`${i}-${k}`} className={`maths__thing ${kind === 'gone' ? 'is-gone' : ''} ${counting === k ? 'is-counting' : ''}`}>
                        {q.thing[0]}
                      </span>
                    ))}
                  </div>
                  <span className="maths__n">
                    {q.a} − {q.b}
                  </span>
                </div>
              </>
            )}
            <span className="maths__op">=</span>
            <span className={`maths__answer ${right ? 'is-right' : ''}`}>{right ? q.answer : '?'}</span>
          </div>
          <div className="maths__choices">
            {q.choices.map((n) => (
              <button
                key={`${i}-${n}`}
                type="button"
                className={`maths__choice ${wrong.includes(n) ? 'is-wrong' : ''} ${right && n === q.answer ? 'is-right' : ''}`}
                onClick={() => choose(n)}
              >
                {n}
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="maths__end" />
      )}
      <Stars total={qs.length} results={results} current={i} big={finished} />
      <aside className="maths__side">
        <IconButton label="Say it again" onClick={() => !finished && ask()}>
          <SpeakerIcon />
        </IconButton>
        <IconButton label="Choose another game" onClick={onBack}>
          <PicturesIcon />
        </IconButton>
      </aside>
      {finished && (
        <div className="done-bar">
          <BigButton
            onClick={() => {
              playSound('pop');
              setQs(Array.from({ length: ROUND }, () => makeQ(mode, max)));
              setResults([]);
              setI(0);
            }}
          >
            Play again
          </BigButton>
          <BigButton variant="secondary" onClick={onBack}>
            Something else
          </BigButton>
        </div>
      )}
    </div>
  );
}

function Group({ things, thing, counting, n }: { things: number[]; thing: string; counting: number; n: number }) {
  return (
    <div className="maths__group">
      <div className="maths__things">
        {things.map((k) => (
          <span key={k} className={`maths__thing ${counting === k ? 'is-counting' : ''}`}>
            {thing}
          </span>
        ))}
      </div>
      <span className="maths__n">{n}</span>
    </div>
  );
}
