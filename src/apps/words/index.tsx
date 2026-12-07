import { useEffect, useMemo, useRef, useState } from 'react';
import type { ActivityProps } from '../types';
import { imageUrl, useLibrary, type LibraryImage } from '../../kit/library';
import { confetti, playSound, speak } from '../../kit/feedback';
import { recordFinish } from '../../kit/progress';
import { BigButton, IconButton } from '../../kit/ui';
import { PicturesIcon, SpeakerIcon } from '../../kit/ui/icons';
import { Stars } from '../../kit/ui/Stars';
import { sample, shuffle } from '../../kit/random';
import './words.css';

type Mode = 'spell' | 'fill';
const ROUND = 6;
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** Short, one-word picture names make good spelling words. */
function wordPictures(all: LibraryImage[]): LibraryImage[] {
  const seen = new Set<string>();
  return all.filter((img) => {
    const w = img.title.trim().toUpperCase();
    if (!/^[A-Z]{3,6}$/.test(w) || seen.has(w)) return false;
    seen.add(w);
    return true;
  });
}

/** Word games: spell the picture's name, or fill in its missing letter. */
export default function Words(_: ActivityProps) {
  const library = useLibrary();
  const [mode, setMode] = useState<Mode | null>(null);
  const pool = useMemo(() => wordPictures(library?.flatMap((g) => g.images) ?? []), [library]);

  if (!library) return <div className="center"><div className="spinner" /></div>;
  if (mode) return <Game key={mode} mode={mode} pool={pool} onBack={() => setMode(null)} />;
  return (
    <div className="choose">
      <h1>🔤 Word games</h1>
      <div className="choose__options">
        <button type="button" className="choose__btn" onClick={() => { playSound('pop'); speak('Spell it!'); setMode('spell'); }}>
          <span className="choose__big">🐱 → C·A·T</span>
          Spell it
        </button>
        <button type="button" className="choose__btn" onClick={() => { playSound('pop'); speak('Missing letter!'); setMode('fill'); }}>
          <span className="choose__big">C _ T</span>
          Missing letter
        </button>
      </div>
    </div>
  );
}

interface Item {
  image: LibraryImage;
  word: string;
  /** Spell: the shuffled letter tiles. Fill: index of the hidden letter. */
  tiles: string[];
  gap: number;
  choices: string[];
}

function makeRound(pool: LibraryImage[], mode: Mode): Item[] {
  // Shorter words first: easier to start with.
  return sample(pool, ROUND)
    .sort((a, b) => a.title.length - b.title.length)
    .map((image) => {
      const word = image.title.trim().toUpperCase();
      const gap = mode === 'fill' ? Math.floor(Math.random() * word.length) : -1;
      const others = shuffle(ALPHABET.split('').filter((c) => c !== word[gap]));
      let tiles = shuffle(word.split(''));
      if (word.length > 1) for (let k = 0; tiles.join('') === word && k < 5; k++) tiles = shuffle(word.split(''));
      return {
        image,
        word,
        tiles,
        gap,
        choices: gap >= 0 ? shuffle([word[gap], others[0], others[1]]) : [],
      };
    });
}

function Game({ mode, pool, onBack }: { mode: Mode; pool: LibraryImage[]; onBack: () => void }) {
  const [round, setRound] = useState(() => makeRound(pool, mode));
  const [i, setI] = useState(0);
  const [filled, setFilled] = useState(0);
  const [used, setUsed] = useState<number[]>([]);
  const [shake, setShake] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [solved, setSolved] = useState(false);
  const [results, setResults] = useState<boolean[]>([]);
  const timer = useRef<number>(undefined);
  const finished = i >= round.length;
  const item = round[Math.min(i, round.length - 1)];

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (finished) {
      confetti();
      playSound('cheer');
      speak('Wonderful words!');
      void recordFinish('words', { item: mode, title: `${mode === 'spell' ? 'Spell it' : 'Missing letter'} (${round.map((r) => r.word.toLowerCase()).join(', ')})` });
      return;
    }
    const t = setTimeout(() => speak(mode === 'spell' ? `Spell… ${item.word.toLowerCase()}!` : `${item.word.toLowerCase()}. Which letter is missing?`), 350);
    return () => clearTimeout(t);
  }, [i, round, finished]); // eslint-disable-line react-hooks/exhaustive-deps

  const win = () => {
    setSolved(true);
    playSound('pop');
    setTimeout(() => speak(`${item.word.split('').join(', ')}. ${item.word.toLowerCase()}!`), 150);
    setResults((r) => [...r, mistakes === 0]);
    timer.current = window.setTimeout(() => {
      setSolved(false);
      setFilled(0);
      setUsed([]);
      setMistakes(0);
      setI((v) => v + 1);
    }, 2600);
  };

  const oops = (letter: string) => {
    playSound('oops');
    setShake(letter);
    setMistakes((m) => m + 1);
    setTimeout(() => setShake(null), 420);
  };

  const tapTile = (k: number) => {
    if (solved || used.includes(k)) return;
    const letter = item.tiles[k];
    if (letter === item.word[filled]) {
      playSound('tap');
      speak(letter);
      setUsed((u) => [...u, k]);
      if (filled + 1 === item.word.length) {
        setFilled(item.word.length);
        win();
      } else setFilled((f) => f + 1);
    } else {
      speak(`${letter}… try another letter`);
      oops(`${k}`);
    }
  };

  const tapChoice = (letter: string) => {
    if (solved) return;
    if (letter === item.word[item.gap]) win();
    else {
      speak(`Not ${letter}… try again`);
      oops(letter);
    }
  };

  const shown = (pos: number) => {
    if (mode === 'spell') return pos < filled ? item.word[pos] : '';
    return pos === item.gap && !solved ? '' : item.word[pos];
  };

  return (
    <div className="words">
      {!finished ? (
        <div className="words__play" key={i}>
          <button type="button" className="words__pic" onClick={() => speak(item.word.toLowerCase())} aria-label={`Picture. Tap to hear the word`}>
            <img src={imageUrl(item.image)} alt="" draggable={false} />
          </button>
          <div className={`words__slots ${solved ? 'is-solved' : ''}`} aria-label={solved ? item.word : 'Word'}>
            {item.word.split('').map((_, pos) => (
              <span key={pos} className={`words__slot ${shown(pos) ? 'is-filled' : ''} ${mode === 'fill' && pos === item.gap ? 'is-gap' : ''}`}>
                {shown(pos)}
              </span>
            ))}
          </div>
          <div className="words__tiles">
            {mode === 'spell'
              ? item.tiles.map((t, k) => (
                  <button
                    key={k}
                    type="button"
                    className={`words__tile ${used.includes(k) ? 'is-used' : ''} ${shake === `${k}` ? 'is-shaking' : ''}`}
                    onClick={() => tapTile(k)}
                    disabled={used.includes(k)}
                  >
                    {t}
                  </button>
                ))
              : item.choices.map((c) => (
                  <button key={c} type="button" className={`words__tile ${shake === c ? 'is-shaking' : ''}`} onClick={() => tapChoice(c)}>
                    {c}
                  </button>
                ))}
          </div>
        </div>
      ) : (
        <div className="words__play" />
      )}
      <Stars total={round.length} results={results} current={i} big={finished} />
      <aside className="words__side">
        <IconButton label="Say the word" onClick={() => !finished && speak(item.word.toLowerCase())}>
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
              setRound(makeRound(pool, mode));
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
