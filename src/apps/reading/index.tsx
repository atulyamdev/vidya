import { Fragment, useEffect, useRef, useState } from 'react';
import type { ActivityProps } from '../types';
import { confetti, playSound, speak, speakParts } from '../../kit/feedback';
import { recordFinish } from '../../kit/progress';
import { BigButton, IconButton } from '../../kit/ui';
import { PicturesIcon, SpeakerIcon } from '../../kit/ui/icons';
import { Stars } from '../../kit/ui/Stars';
import { sample, shuffle } from '../../kit/random';
import './reading.css';

type Level = 1 | 2 | 3;
/** A sentence and the picture that shows it. Pictures within a level are all different. */
type Line = [sentence: string, picture: string];

const LINES: Record<Level, Line[]> = {
  1: [
    ['I see a cat.', '🐱'],
    ['A red apple.', '🍎'],
    ['The sun is hot.', '☀️'],
    ['A big dog.', '🐕'],
    ['I like cake.', '🎂'],
    ['A fish can swim.', '🐟'],
    ['The bus is red.', '🚌'],
    ['A bird can fly.', '🐦'],
    ['I see the moon.', '🌙'],
    ['A pig in mud.', '🐷'],
    ['The frog can hop.', '🐸'],
    ['I have a hat.', '🎩'],
    ['A duck can swim.', '🦆'],
    ['The car is fast.', '🏎️'],
    ['I can run.', '🏃'],
    ['A cup of milk.', '🥛'],
  ],
  2: [
    ['The cat is asleep.', '🐱💤'],
    ['A dog runs to the ball.', '🐕⚽'],
    ['The fish swims in the sea.', '🐠🌊'],
    ['I eat a banana for lunch.', '🍌'],
    ['The rocket goes to the moon.', '🚀🌙'],
    ['A bee sits on a flower.', '🐝🌸'],
    ['The train goes on the track.', '🚂'],
    ['It is raining today.', '🌧️'],
    ['The snowman is very cold.', '⛄'],
    ['My teddy is soft.', '🧸'],
    ['The baby is sleeping.', '👶💤'],
    ['Dad reads a book.', '👨📖'],
    ['The bird sits in a tree.', '🐦🌳'],
    ['We play on the beach.', '🏖️'],
    ['The whale is very big.', '🐋'],
    ['I brush my teeth.', '🪥'],
  ],
  3: [
    ['The dog is wet. He jumps in the bath.', '🐕🛁'],
    ['It is my birthday. I have a big cake.', '🎂🎈'],
    ['Look up at night. The stars are out.', '🌙⭐'],
    ['The hen sits on her eggs. Soon a chick will hatch.', '🐔🥚'],
    ['We put on our coats. It is snowing!', '🧥❄️'],
    ['The bee goes from flower to flower. It makes honey.', '🐝🍯'],
    ['Mum plants a seed. She gives it water.', '🌱💧'],
    ['The fire engine is fast. It goes to the fire.', '🚒🔥'],
    ['I am hungry. I eat a red apple.', '🍎😋'],
    ['The rocket blasts off. It flies to space.', '🚀✨'],
    ['The cat sees a mouse. The mouse runs away!', '🐱🐭'],
    ['It is hot today. We go to the beach.', '☀️🏖️'],
    ['The frog sits on a leaf. Then it jumps in the pond.', '🐸🪷'],
    ['My kite is in the sky. The wind blows it up high.', '🪁💨'],
  ],
};
const ROUND = 6;

interface Q {
  line: Line;
  words: string[];
  choices: string[];
}

function makeRound(level: Level): Q[] {
  const lines = LINES[level];
  return sample(lines, ROUND).map((line) => ({
    line,
    words: line[0].split(' '),
    choices: shuffle([line[1], ...sample(lines.filter((l) => l !== line), 2).map((l) => l[1])]),
  }));
}

/** Strip punctuation so a word is spoken on its own. */
const bare = (w: string) => w.replace(/[.,!?]/g, '');

/** Reading: read a short sentence (tap words to hear them), then pick the matching picture. */
export default function Reading(_: ActivityProps) {
  const [level, setLevel] = useState<Level | null>(null);
  if (level) return <Game key={level} level={level} onBack={() => setLevel(null)} />;
  return (
    <div className="choose">
      <h1>📖 Read it</h1>
      <div className="choose__options">
        <button type="button" className="choose__btn" onClick={() => { playSound('pop'); speak('Short sentences'); setLevel(1); }}>
          <span className="choose__big">🐱</span>
          I see a cat.
        </button>
        <button type="button" className="choose__btn" onClick={() => { playSound('pop'); speak('Longer sentences'); setLevel(2); }}>
          <span className="choose__big">🐝🌸</span>
          A bee sits on a flower.
        </button>
        <button type="button" className="choose__btn" onClick={() => { playSound('pop'); speak('Little stories'); setLevel(3); }}>
          <span className="choose__big">🐔🥚</span>
          Little stories
        </button>
      </div>
    </div>
  );
}

function Game({ level, onBack }: { level: Level; onBack: () => void }) {
  const [qs, setQs] = useState(() => makeRound(level));
  const [i, setI] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [wrong, setWrong] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  const [reading, setReading] = useState(-1);
  const timer = useRef(0);
  const finished = i >= qs.length;
  const q = qs[Math.min(i, qs.length - 1)];

  /** Read word by word, lighting up each word as it is said. */
  const readAlong = () => speakParts(q.words.map(bare), setReading);
  const readWhole = () => {
    setReading(-1);
    speak(q.line[0]);
  };

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    setReading(-1);
    if (finished) {
      confetti();
      playSound('cheer');
      speak('Super reading!');
      void recordFinish('reading', { item: `level-${level}`, title: `Reading level ${level} (${results.filter(Boolean).length}/${ROUND} first try)` });
      return;
    }
    // Let the child try to read it first; 👆 or a wrong pick reads it along with them.
    if (i > 0) return;
    const t = setTimeout(() => speak('Read it, then find the picture!'), 500);
    return () => clearTimeout(t);
  }, [i, qs, finished]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (pic: string) => {
    if (right || finished) return;
    if (pic === q.line[1]) {
      setRight(true);
      playSound('pop');
      speak(`Yes! ${q.line[0]}`);
      setResults((r) => [...r, wrong.length === 0]);
      timer.current = window.setTimeout(() => {
        setRight(false);
        setWrong([]);
        setI((v) => v + 1);
      }, 2400);
    } else {
      setWrong((ws) => (ws.includes(pic) ? ws : [...ws, pic]));
      playSound('oops');
      readAlong();
    }
  };

  return (
    <div className={`quiz read read--l${level}`}>
      {!finished ? (
        <>
          <div className="quiz__ask">
            <p className={`read__sentence ${right ? 'is-right' : ''}`} aria-label={q.line[0]}>
              {q.words.map((w, k) => (
                <Fragment key={`${i}-${k}`}>
                  <button
                    type="button"
                    className={`read__word ${reading === k ? 'is-reading' : ''}`}
                    onClick={() => speakParts([bare(w)], (n) => setReading(n < 0 ? -1 : k))}
                  >
                    {w}
                  </button>
                  {/* Each sentence starts on a new line. */}
                  {/[.!?]$/.test(w) && k < q.words.length - 1 && <span className="read__break" aria-hidden />}
                </Fragment>
              ))}
            </p>
          </div>
          <div className="quiz__choices">
            {q.choices.map((pic) => (
              <button
                key={`${i}-${pic}`}
                type="button"
                className={`quiz__choice read__pic ${wrong.includes(pic) ? 'is-wrong' : ''} ${right && pic === q.line[1] ? 'is-right' : ''}`}
                onClick={() => choose(pic)}
                aria-label={`Picture ${q.choices.indexOf(pic) + 1}`}
              >
                <span className="quiz__choice-emoji">{pic}</span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="quiz__end" />
      )}
      <Stars total={qs.length} results={results} current={i} big={finished} />
      <aside className="quiz__side">
        <IconButton label="Read it to me" onClick={() => !finished && readWhole()}>
          <SpeakerIcon />
        </IconButton>
        <IconButton label="Read it slowly with me" onClick={() => !finished && readAlong()}>
          <span className="read__slow" aria-hidden>👆</span>
        </IconButton>
        <IconButton label="Choose another level" onClick={onBack}>
          <PicturesIcon />
        </IconButton>
      </aside>
      {finished && (
        <div className="done-bar">
          <BigButton
            onClick={() => {
              playSound('pop');
              setQs(makeRound(level));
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
