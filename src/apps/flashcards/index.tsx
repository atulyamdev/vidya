import { useEffect, useMemo, useRef, useState } from 'react';
import type { ActivityProps } from '../types';
import { imageUrl, useLibrary, type LibraryGroup, type LibraryImage } from '../../kit/library';
import { TopicPicker, everythingGroup } from '../../kit/library/TopicPicker';
import { confetti, playSound, speak, speakParts } from '../../kit/feedback';
import { recordFinish } from '../../kit/progress';
import { BigButton, IconButton } from '../../kit/ui';
import { ArrowLeftIcon, ArrowRightIcon, PicturesIcon, SpeakerIcon } from '../../kit/ui/icons';
import { sample, shuffle } from '../../kit/random';
import './flashcards.css';

type Mode = 'look' | 'find';
const QUIZ_LENGTH = 8;

/** Flashcards: look at pictures and hear their names, then a "find the…" quiz. */
export default function Flashcards(_: ActivityProps) {
  const library = useLibrary();
  const [topic, setTopic] = useState<LibraryGroup | null>(null);
  const [mode, setMode] = useState<Mode | null>(null);

  if (topic && mode === 'look') return <Look topic={topic} onBack={() => setMode(null)} />;
  if (topic && mode === 'find') return <Find topic={topic} onBack={() => setMode(null)} />;
  if (topic) {
    const pick = (m: Mode, label: string) => {
      playSound('pop');
      speak(label);
      setMode(m);
    };
    return (
      <div className="fc-mode">
        <h1>
          <span aria-hidden>{topic.emoji}</span> {topic.title}
        </h1>
        <div className="fc-mode__options">
          <button type="button" className="fc-mode__btn" onClick={() => pick('look', 'Look and listen')}>
            <span aria-hidden>👀</span>
            Look &amp; listen
          </button>
          <button type="button" className="fc-mode__btn" onClick={() => pick('find', 'Find it!')}>
            <span aria-hidden>🔍</span>
            Find it!
          </button>
        </div>
        <IconButton label="Pick another topic" onClick={() => setTopic(null)}>
          <PicturesIcon />
        </IconButton>
      </div>
    );
  }
  return <TopicPicker title="Flashcards" emoji="📇" minImages={3} onPick={setTopic} extra={everythingGroup(library)} />;
}

function Look({ topic, onBack }: { topic: LibraryGroup; onBack: () => void }) {
  const deck = useMemo(() => shuffle(topic.images), [topic]);
  const [i, setI] = useState(0);
  const card = deck[i];
  const swipe = useRef<{ x: number; id: number } | null>(null);

  const [reading, setReading] = useState(-1);
  const facts = card.facts ?? [];
  // Piece 0 is the name; piece n is fact n-1.
  const readAll = () => speakParts([card.title, ...facts], setReading);

  useEffect(() => {
    setReading(-1);
    const t = setTimeout(readAll, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card]);

  const go = (d: number) => {
    playSound('flip');
    setI((v) => (v + d + deck.length) % deck.length);
  };

  return (
    <div className="fc">
      <div
        className="fc-look"
        onPointerDown={(e) => (swipe.current = { x: e.clientX, id: e.pointerId })}
        onPointerUp={(e) => {
          const s = swipe.current;
          swipe.current = null;
          if (!s || s.id !== e.pointerId) return;
          const dx = e.clientX - s.x;
          if (Math.abs(dx) > 80) go(dx < 0 ? 1 : -1);
        }}
      >
        <IconButton label="Previous picture" className="fc-look__arrow" onClick={() => go(-1)}>
          <ArrowLeftIcon />
        </IconButton>
        <div className={`fc-look__main${facts.length ? ' has-facts' : ''}`}>
          <button key={card.id} type="button" className={`fc-card${reading === 0 ? ' is-reading' : ''}`} onClick={readAll} aria-label={`${card.title}. Tap to hear it again`}>
            <img src={imageUrl(card)} alt="" draggable={false} />
            <span className="fc-card__name">{card.title}</span>
          </button>
          {facts.length > 0 && (
            <ul className="fc-facts" aria-label="Fun facts">
              {facts.map((f, n) => (
                <li key={`${card.id}-${n}`}>
                  <button type="button" className={`fc-fact${reading === n + 1 ? ' is-reading' : ''}`} onClick={() => speakParts([f], (k) => setReading(k < 0 ? -1 : n + 1))}>
                    <span className="fc-fact__icon" aria-hidden>💡</span>
                    {f}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <IconButton label="Next picture" className="fc-look__arrow" onClick={() => go(1)}>
          <ArrowRightIcon />
        </IconButton>
      </div>
      <div className="fc-progress" aria-hidden>
        {i + 1} / {deck.length}
      </div>
      <aside className="fc__side">
        <IconButton label="Choose another game" onClick={onBack}>
          <PicturesIcon />
        </IconButton>
      </aside>
    </div>
  );
}

interface Question {
  answer: LibraryImage;
  choices: LibraryImage[];
}

function makeQuiz(topic: LibraryGroup): Question[] {
  const n = Math.min(QUIZ_LENGTH, topic.images.length);
  const per = Math.min(4, topic.images.length);
  return sample(topic.images, n).map((answer) => ({
    answer,
    choices: shuffle([answer, ...sample(topic.images.filter((x) => x.id !== answer.id), per - 1)]),
  }));
}

function Find({ topic, onBack }: { topic: LibraryGroup; onBack: () => void }) {
  const [quiz, setQuiz] = useState(() => makeQuiz(topic));
  const [q, setQ] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  /** Per question: answered on the first try? */
  const [results, setResults] = useState<boolean[]>([]);
  const timer = useRef<number>(undefined);
  const finished = q >= quiz.length;
  const question = quiz[Math.min(q, quiz.length - 1)];

  const ask = (img: LibraryImage) => speak(`Find… ${img.title}!`);

  useEffect(() => {
    if (finished) {
      confetti();
      playSound('cheer');
      speak('Well done!');
      void recordFinish('flashcards', { item: topic.id, title: `Find it: ${topic.title} (${results.filter(Boolean).length}/${quiz.length} first try)` });
      return;
    }
    const t = setTimeout(() => ask(question.answer), 300);
    return () => clearTimeout(t);
  }, [q, quiz, finished]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => clearTimeout(timer.current), []);

  const choose = (img: LibraryImage) => {
    if (right || finished) return;
    if (img.id === question.answer.id) {
      setRight(true);
      playSound('pop');
      speak(`Yes! ${img.title}!`);
      setResults((r) => [...r, wrong.length === 0]);
      timer.current = window.setTimeout(() => {
        setRight(false);
        setWrong([]);
        setQ((v) => v + 1);
      }, 1500);
    } else {
      if (!wrong.includes(img.id)) setWrong((w) => [...w, img.id]);
      playSound('oops');
      speak(`That's ${img.title}. Find… ${question.answer.title}!`);
    }
  };

  const again = () => {
    playSound('pop');
    setQuiz(makeQuiz(topic));
    setResults([]);
    setWrong([]);
    setRight(false);
    setQ(0);
  };

  return (
    <div className="fc">
      <div className="fc-find">
        <div className="fc-find__prompt">
          <IconButton label="Say it again" className="fc-find__say" onClick={() => !finished && ask(question.answer)}>
            <SpeakerIcon />
          </IconButton>
          <span className="fc-find__word">{finished ? 'Well done!' : question.answer.title}</span>
        </div>
        {!finished && (
          <div className={`fc-find__choices n${question.choices.length}`}>
            {question.choices.map((img) => {
              const isAnswer = img.id === question.answer.id;
              const state = right && isAnswer ? 'is-right' : wrong.includes(img.id) ? 'is-wrong' : right ? 'is-dim' : '';
              return (
                <button key={`${q}-${img.id}`} type="button" className={`fc-choice ${state}`} onClick={() => choose(img)} aria-label={img.title}>
                  <img src={imageUrl(img)} alt="" draggable={false} />
                </button>
              );
            })}
          </div>
        )}
        <div className={`fc-stars ${finished ? 'is-big' : ''}`} aria-label={`${results.filter(Boolean).length} stars`}>
          {quiz.map((_, k) => (
            <span key={k} className={k < results.length ? (results[k] ? 'is-gold' : 'is-silver') : k === q ? 'is-now' : ''} aria-hidden>
              ★
            </span>
          ))}
        </div>
      </div>
      <aside className="fc__side">
        <IconButton label="Choose another game" onClick={onBack}>
          <PicturesIcon />
        </IconButton>
      </aside>
      {finished && (
        <div className="done-bar">
          <BigButton onClick={again}>Play again</BigButton>
          <BigButton variant="secondary" onClick={onBack}>
            Something else
          </BigButton>
        </div>
      )}
    </div>
  );
}
