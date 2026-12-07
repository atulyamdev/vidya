import { useEffect, useRef, useState } from 'react';
import type { ActivityProps } from '../types';
import { confetti, playSound, speak } from '../../kit/feedback';
import { recordFinish } from '../../kit/progress';
import { BigButton, IconButton } from '../../kit/ui';
import { PicturesIcon, SpeakerIcon } from '../../kit/ui/icons';
import { Stars } from '../../kit/ui/Stars';
import { sample, shuffle } from '../../kit/random';
import { SEQUENCES, THEMES, UNITS, type Sequence, type Thing } from './data';
import './patterns.css';

type Mode = 'next' | 'order';
type Level = 1 | 2;

/** Patterns: "what comes next?" and "put them in order". */
export default function Patterns(_: ActivityProps) {
  const [mode, setMode] = useState<Mode | null>(null);
  const [level, setLevel] = useState<Level | null>(null);

  if (mode === 'order') return <Order onBack={() => setMode(null)} />;
  if (mode === 'next' && level) return <Next key={level} level={level} onBack={() => setLevel(null)} />;
  if (mode === 'next') {
    return (
      <div className="choose">
        <h1>What comes next?</h1>
        <div className="choose__options">
          <button type="button" className="choose__btn" onClick={() => { playSound('pop'); speak('Easy'); setLevel(1); }}>
            <span className="choose__big">🔴🔵🔴🔵</span>
            Easy
          </button>
          <button type="button" className="choose__btn" onClick={() => { playSound('pop'); speak('Tricky'); setLevel(2); }}>
            <span className="choose__big">🔴🔵🟡🔴</span>
            Tricky
          </button>
        </div>
        <IconButton label="Back" onClick={() => setMode(null)}>
          <PicturesIcon />
        </IconButton>
      </div>
    );
  }
  return (
    <div className="choose">
      <h1>🧩 Patterns</h1>
      <div className="choose__options">
        <button type="button" className="choose__btn" onClick={() => { playSound('pop'); speak('What comes next?'); setMode('next'); }}>
          <span className="choose__big">🍎🍌🍎❓</span>
          What comes next?
        </button>
        <button type="button" className="choose__btn" onClick={() => { playSound('pop'); speak('Put them in order'); setMode('order'); }}>
          <span className="choose__big">🥚🐣🐔</span>
          Put in order
        </button>
      </div>
    </div>
  );
}

/* ---------- What comes next? ---------- */

const NEXT_ROUND = 6;

interface NextQ {
  row: Thing[];
  gap: number;
  choices: Thing[];
}

function makeNext(level: Level): NextQ {
  const theme = shuffle(THEMES[Math.floor(Math.random() * THEMES.length)]);
  const unit = UNITS[level][Math.floor(Math.random() * UNITS[level].length)];
  const repeats = unit.length === 2 ? 4 : unit.length === 3 ? 3 : 2;
  const row = Array.from({ length: unit.length * repeats }, (_, k) => theme[unit.charCodeAt(k % unit.length) - 65]);
  // Easy: the gap is always at the end. Tricky: anywhere in the last repeat.
  const gap = level === 1 ? row.length - 1 : row.length - 1 - Math.floor(Math.random() * unit.length);
  const answer = row[gap];
  const others = theme.filter((t) => t !== answer);
  return { row, gap, choices: shuffle([answer, ...sample(others, 2)]) };
}

function Next({ level, onBack }: { level: Level; onBack: () => void }) {
  const [qs, setQs] = useState(() => Array.from({ length: NEXT_ROUND }, () => makeNext(level)));
  const [i, setI] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [wrong, setWrong] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  const [saying, setSaying] = useState(-1);
  const timers = useRef<number[]>([]);
  const finished = i >= qs.length;
  const q = qs[Math.min(i, qs.length - 1)];

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  const stopTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => stopTimers, []);

  /** Say the row aloud, one thing at a time, lighting each up; the gap is "what?". */
  const sayRow = (filled: boolean) => {
    stopTimers();
    q.row.forEach((t, k) =>
      later(() => {
        setSaying(k);
        speak(k === q.gap && !filled ? 'what?' : t[1]);
      }, k * 650),
    );
    later(() => setSaying(-1), q.row.length * 650);
  };

  useEffect(() => {
    if (finished) {
      confetti();
      playSound('cheer');
      speak('Pattern star!');
      void recordFinish('patterns', { item: `next-${level}`, title: `What comes next? ${level === 1 ? 'easy' : 'tricky'} (${results.filter(Boolean).length}/${NEXT_ROUND} first try)` });
      return;
    }
    const t = setTimeout(() => sayRow(false), 400);
    return () => clearTimeout(t);
  }, [i, qs, finished]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (t: Thing) => {
    if (right || finished) return;
    if (t === q.row[q.gap]) {
      setRight(true);
      playSound('pop');
      setResults((r) => [...r, wrong.length === 0]);
      sayRow(true);
      later(() => {
        setRight(false);
        setWrong([]);
        setI((v) => v + 1);
      }, q.row.length * 650 + 900);
    } else {
      setWrong((ws) => (ws.includes(t[0]) ? ws : [...ws, t[0]]));
      playSound('oops');
      speak(`Not ${t[1]}. Listen again!`);
      later(() => sayRow(false), 1400);
    }
  };

  return (
    <div className="quiz pat">
      {!finished ? (
        <>
          <div className="quiz__ask">
            <div className={`pat__row ${right ? 'is-right' : ''}`}>
              {q.row.map((t, k) => (
                <span key={`${i}-${k}`} className={`pat__cell ${k === q.gap ? 'is-gap' : ''} ${saying === k ? 'is-saying' : ''}`}>
                  {k === q.gap && !right ? '?' : t[0]}
                </span>
              ))}
            </div>
          </div>
          <div className="quiz__choices">
            {q.choices.map((t) => (
              <button
                key={`${i}-${t[0]}`}
                type="button"
                className={`quiz__choice ${wrong.includes(t[0]) ? 'is-wrong' : ''} ${right && t === q.row[q.gap] ? 'is-right' : ''}`}
                onClick={() => choose(t)}
                aria-label={t[1]}
              >
                <span className="quiz__choice-emoji">{t[0]}</span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="quiz__end" />
      )}
      <Stars total={qs.length} results={results} current={i} big={finished} />
      <aside className="quiz__side">
        <IconButton label="Say it again" onClick={() => !finished && sayRow(right)}>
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
              setQs(Array.from({ length: NEXT_ROUND }, () => makeNext(level)));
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

/* ---------- Put in order ---------- */

const ORDER_ROUND = 4;

/** Shuffle until the cards are not already in order. */
function jumble(steps: Thing[]): Thing[] {
  let out = shuffle(steps);
  while (out.every((t, k) => t === steps[k])) out = shuffle(steps);
  return out;
}

function Order({ onBack }: { onBack: () => void }) {
  const [seqs, setSeqs] = useState<Sequence[]>(() => sample(SEQUENCES, ORDER_ROUND));
  const [i, setI] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [placed, setPlaced] = useState(0);
  const [mistake, setMistake] = useState(false);
  const [shake, setShake] = useState<string | null>(null);
  const [cards, setCards] = useState<Thing[]>(() => jumble(seqs[0].steps));
  const timer = useRef(0);
  const finished = i >= seqs.length;
  const seq = seqs[Math.min(i, seqs.length - 1)];
  const done = placed >= seq.steps.length;

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (finished) {
      confetti();
      playSound('cheer');
      speak('You put everything in order!');
      void recordFinish('patterns', { item: 'order', title: `Put in order (${results.filter(Boolean).length}/${ORDER_ROUND} first try)` });
      return;
    }
    setCards(jumble(seq.steps));
    setPlaced(0);
    setMistake(false);
    const t = setTimeout(() => speak(`${seq.title}. What comes first?`), 400);
    return () => clearTimeout(t);
  }, [i, seqs, finished]); // eslint-disable-line react-hooks/exhaustive-deps

  const tap = (t: Thing) => {
    if (done || finished) return;
    if (t === seq.steps[placed]) {
      playSound('pop');
      const n = placed + 1;
      setPlaced(n);
      if (n === seq.steps.length) {
        speak(`${seq.steps.map((s) => s[1]).join(', then ')}!`);
        setResults((r) => [...r, !mistake]);
        timer.current = window.setTimeout(() => setI((v) => v + 1), 1500 + seq.steps.length * 1100);
      } else {
        speak(`${t[1]}. What comes next?`);
      }
    } else {
      setMistake(true);
      setShake(t[0]);
      playSound('oops');
      speak(placed === 0 ? `Not yet. What comes first?` : `Not yet. What comes after ${seq.steps[placed - 1][1]}?`);
      window.setTimeout(() => setShake(null), 450);
    }
  };

  return (
    <div className="quiz pat">
      {!finished ? (
        <>
          <div className="quiz__ask pat__order">
            <h2 className="pat__title">{seq.title}</h2>
            <div className={`pat__slots ${done ? 'is-right' : ''}`}>
              {seq.steps.map((t, k) => (
                <div key={`${i}-${k}`} className={`pat__slot ${k < placed ? 'is-filled' : ''}`}>
                  {k < placed ? (
                    <button type="button" className="pat__placed" onClick={() => speak(t[1])} aria-label={t[1]}>
                      {t[0]}
                    </button>
                  ) : (
                    <span className="pat__num">{k + 1}</span>
                  )}
                  {k < seq.steps.length - 1 && <span className="pat__then" aria-hidden>➜</span>}
                </div>
              ))}
            </div>
          </div>
          <div className="quiz__choices">
            {cards
              .filter((t) => seq.steps.indexOf(t) >= placed)
              .map((t) => (
                <button
                  key={`${i}-${t[0]}-${t[1]}`}
                  type="button"
                  className={`quiz__choice ${shake === t[0] ? 'is-wrong' : ''}`}
                  onClick={() => tap(t)}
                  aria-label={t[1]}
                >
                  <span className="quiz__choice-emoji">{t[0]}</span>
                </button>
              ))}
          </div>
        </>
      ) : (
        <div className="quiz__end" />
      )}
      <Stars total={seqs.length} results={results} current={i} big={finished} />
      <aside className="quiz__side">
        <IconButton label="Say it again" onClick={() => !finished && speak(placed === 0 ? `${seq.title}. What comes first?` : 'What comes next?')}>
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
              setSeqs(sample(SEQUENCES, ORDER_ROUND));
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
