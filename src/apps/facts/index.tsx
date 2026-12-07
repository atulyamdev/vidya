import { useEffect, useRef, useState } from 'react';
import type { ActivityProps } from '../types';
import { confetti, playSound, speak } from '../../kit/feedback';
import { imageUrl, useLibrary, type LibraryGroup, type LibraryImage } from '../../kit/library';
import { TopicPicker, everythingGroup } from '../../kit/library/TopicPicker';
import { recordFinish } from '../../kit/progress';
import { BigButton, IconButton } from '../../kit/ui';
import { PicturesIcon, SpeakerIcon } from '../../kit/ui/icons';
import { Stars } from '../../kit/ui/Stars';
import { sample, shuffle } from '../../kit/random';
import './facts.css';

const ROUND = 6;
const hasFacts = (img: LibraryImage) => !!img.facts?.length;

/** Did you know? Hear a fun fact and find the picture it is about. */
export default function Facts(_: ActivityProps) {
  const library = useLibrary();
  const [topic, setTopic] = useState<LibraryGroup | null>(null);
  if (topic) return <Game key={topic.id} topic={topic} onBack={() => setTopic(null)} />;
  return <TopicPicker title="Did you know?" emoji="💡" minImages={3} filter={hasFacts} onPick={setTopic} extra={everythingGroup(library)} />;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Hide the picture's name in a fact, so the fact is a clue and not the answer. */
function hideName(fact: string, title: string): { shown: string; said: string } {
  const words = [title];
  const last = title.split(' ').pop()!;
  if (last !== title && last.length > 3) words.push(last);
  const re = new RegExp(`\\b(${words.map(escape).join('|')})(e?s)?\\b`, 'gi');
  return { shown: fact.replace(re, '_____'), said: fact.replace(re, '…') };
}

interface Q {
  answer: LibraryImage;
  fact: string;
  shown: string;
  said: string;
  choices: LibraryImage[];
}

function makeRound(topic: LibraryGroup): Q[] {
  const pool = topic.images.filter(hasFacts);
  return sample(pool, Math.min(ROUND, pool.length)).map((answer) => {
    const fact = sample(answer.facts!, 1)[0];
    const others = sample(pool.filter((i) => i.title !== answer.title), 2);
    return { answer, fact, ...hideName(fact, answer.title), choices: shuffle([answer, ...others]) };
  });
}

function Game({ topic, onBack }: { topic: LibraryGroup; onBack: () => void }) {
  const [qs, setQs] = useState(() => makeRound(topic));
  const [i, setI] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [wrong, setWrong] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  const timer = useRef(0);
  const finished = i >= qs.length;
  const q = qs[Math.min(i, qs.length - 1)];

  const ask = () => speak(`Did you know? ${q.said} Which one is it?`);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (finished) {
      confetti();
      playSound('cheer');
      speak('You are a fact finder!');
      void recordFinish('facts', { item: topic.id, title: `Did you know? ${topic.title} (${results.filter(Boolean).length}/${qs.length} first try)` });
      return;
    }
    const t = setTimeout(ask, 400);
    return () => clearTimeout(t);
  }, [i, qs, finished]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (img: LibraryImage) => {
    if (right || finished) return;
    if (img === q.answer) {
      setRight(true);
      playSound('pop');
      speak(`Yes! ${q.fact}`);
      setResults((r) => [...r, wrong.length === 0]);
      timer.current = window.setTimeout(() => {
        setRight(false);
        setWrong([]);
        setI((v) => v + 1);
      }, 1800 + q.fact.length * 55);
    } else {
      setWrong((ws) => (ws.includes(img.id) ? ws : [...ws, img.id]));
      playSound('oops');
      speak(`That's the ${img.title}. Try again!`);
    }
  };

  return (
    <div className="quiz facts">
      {!finished ? (
        <>
          <div className="quiz__ask">
            <button type="button" className={`facts__card ${right ? 'is-right' : ''}`} onClick={ask}>
              <span className="facts__bulb" aria-hidden>💡</span>
              <span className="facts__text">{right ? q.fact : q.shown}</span>
            </button>
          </div>
          <div className="quiz__choices">
            {q.choices.map((img) => (
              <button
                key={`${i}-${img.id}`}
                type="button"
                className={`quiz__choice facts__pic ${wrong.includes(img.id) ? 'is-wrong' : ''} ${right && img === q.answer ? 'is-right' : ''}`}
                onClick={() => choose(img)}
                aria-label={img.title}
              >
                <img src={imageUrl(img)} alt="" draggable={false} />
                <span>{img.title}</span>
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
        <IconButton label="Choose another topic" onClick={onBack}>
          <PicturesIcon />
        </IconButton>
      </aside>
      {finished && (
        <div className="done-bar">
          <BigButton
            onClick={() => {
              playSound('pop');
              setQs(makeRound(topic));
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
