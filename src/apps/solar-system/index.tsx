import { useEffect, useRef, useState } from 'react';
import type { ActivityProps } from '../types';
import { playSound, speak } from '../../kit/feedback';
import { recordFinish } from '../../kit/progress';
import { IconButton } from '../../kit/ui';
import { SpeakerIcon } from '../../kit/ui/icons';
import { BODIES, ordinal, type Body } from './bodies';
import './solar-system.css';

const packUrl = (file: string) => `${import.meta.env.BASE_URL}packs/space/${file}`;
/** Ball sizes on screen (not to scale: the real Sun would fill the room). */
const BALL: Record<string, number> = { sun: 15, mercury: 2.6, venus: 3.4, earth: 3.6, mars: 3, jupiter: 6.4, saturn: 5.6, uranus: 4.4, neptune: 4.3 };

/** Solar system explorer: planets circle the Sun; tap one to hear about it. */
export default function SolarSystem(_: ActivityProps) {
  const [selected, setSelected] = useState<Body | null>(null);
  const [paused, setPaused] = useState(false);
  const seen = useRef(new Set<string>());
  // Random starting places, so the planets aren't lined up.
  const [phase] = useState(() => Object.fromEntries(BODIES.map((b) => [b.id, Math.random()])));

  const tell = (b: Body) => speak(`${b.name}. ${b.order ? `The ${ordinal(b.order)} planet from the Sun.` : ''} ${b.facts.join(' ')}`);

  const open = (b: Body) => {
    playSound('pop');
    setSelected(b);
    setPaused(true);
    tell(b);
    seen.current.add(b.id);
    if (seen.current.size === BODIES.length) void recordFinish('solar-system', { item: 'all', title: 'Met the Sun and all 8 planets' });
  };

  useEffect(() => () => speechSynthesis?.cancel(), []);

  const planets = BODIES.filter((b) => b.order > 0);

  return (
    <div className={`sol ${paused ? 'is-paused' : ''}`}>
      <div className="sol__space">
        <div className="sol__system">
          {planets.map((b) => (
            <div key={`orbit-${b.id}`} className="sol__orbit" style={{ ['--r' as string]: orbitRadius(b.order) }} aria-hidden />
          ))}
          <button
            type="button"
            className={`sol__ball sol__sun ${selected?.id === 'sun' ? 'is-on' : ''}`}
            style={{ ['--s' as string]: BALL.sun, background: BODIES[0].look }}
            onClick={() => open(BODIES[0])}
            aria-label="The Sun"
          />
          {planets.map((b) => (
            <div
              key={b.id}
              className="sol__carrier"
              style={{
                ['--r' as string]: orbitRadius(b.order),
                animationDuration: `${b.period}s`,
                animationDelay: `${-phase[b.id] * b.period}s`,
              }}
            >
              <button
                type="button"
                className={`sol__hit ${selected?.id === b.id ? 'is-on' : ''}`}
                onClick={() => open(b)}
                aria-label={b.name}
                style={{ animationDuration: `${b.period}s`, animationDelay: `${-phase[b.id] * b.period}s` }}
              >
                <span
                  className={`sol__ball ${b.ring ? 'has-ring' : ''}`}
                  style={{ ['--s' as string]: BALL[b.id], background: b.look ?? b.color }}
                />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="sol__play"
          onClick={() => {
            playSound('tap');
            setPaused((p) => !p);
          }}
          aria-label={paused ? 'Make the planets move' : 'Stop the planets'}
        >
          {paused ? '▶' : '⏸'}
        </button>
      </div>
      <aside className="sol__panel">
        {selected ? (
          <Card body={selected} onSay={() => tell(selected)} />
        ) : (
          <div className="sol__hello">
            <span aria-hidden>👆🪐</span>
            <p>Tap the Sun or a planet!</p>
          </div>
        )}
      </aside>
    </div>
  );
}

/** Orbit radius as a share of the system's half-width. */
function orbitRadius(order: number) {
  return 0.2 + (order - 1) * 0.112;
}

function Card({ body, onSay }: { body: Body; onSay: () => void }) {
  const earth = 26;
  const planet = Math.min(250, earth * body.size);
  return (
    <div className="sol-card" key={body.id}>
      <div className="sol-card__top">
        <img src={packUrl(body.file)} alt="" draggable={false} />
        <div>
          <h2>{body.name}</h2>
          <span className="sol-card__badge">{body.order ? `Planet ${body.order}` : 'A star'}</span>
        </div>
        <IconButton label="Read it again" className="sol-card__say" onClick={onSay}>
          <SpeakerIcon />
        </IconButton>
      </div>
      <ul className="sol-card__facts">
        {body.facts.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      <div className="sol-card__row">
        <span className="sol-card__label">Moons</span>
        <span className="sol-card__moons" aria-label={body.moons === 'lots' ? 'lots of moons' : `${body.moons} moons`}>
          {body.moons === 'lots' ? '🌙🌙🌙🌙🌙…' : body.moons === 0 ? '—' : '🌙'.repeat(body.moons)}
        </span>
      </div>
      {body.id !== 'sun' ? (
        <div className="sol-card__row sol-card__size">
          <span className="sol-card__label">Size</span>
          <span className="sol-card__compare">
            <span className="sol-card__dot" style={{ width: planet, height: planet, background: body.look ?? body.color }} />
            <span className="sol-card__dot sol-card__earth" style={{ width: earth, height: earth }} title="Earth" />
            <span className="sol-card__small">Earth</span>
          </span>
        </div>
      ) : (
        <div className="sol-card__row">
          <span className="sol-card__label">Size</span>
          <span className="sol-card__small">109 Earths across: far too big to draw here!</span>
        </div>
      )}
    </div>
  );
}
