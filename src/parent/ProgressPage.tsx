import { useEffect, useMemo } from 'react';
import { activities, findActivity } from '../apps/registry';
import { dayKey, stickerById, stickerCounts, useProgress, type Finish, type PlayTime } from '../kit/progress';
import { useArtworks, type Artwork } from '../kit/storage';
import { BigButton } from '../kit/ui';
import { navigate } from '../shell/router';

const DAY_MS = 24 * 60 * 60 * 1000;

function lastDays(n: number): string[] {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) out.push(dayKey(new Date(Date.now() - i * DAY_MS)));
  return out;
}

const minutes = (s: number) => (s < 60 ? (s ? '<1 min' : '0 min') : s < 3600 ? `${Math.round(s / 60)} min` : `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min`);
const sum = (o: Record<string, number> | undefined) => Object.values(o ?? {}).reduce((a, b) => a + b, 0);

function timeByActivity(time: PlayTime, days: string[]) {
  const m = new Map<string, number>();
  for (const d of days) for (const [id, s] of Object.entries(time[d] ?? {})) m.set(id, (m.get(id) ?? 0) + s);
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

/** What has the child been doing? Time, things finished, stickers and drawings. */
export function ProgressPage() {
  const progress = useProgress();
  const artworks = useArtworks();
  const week = useMemo(() => lastDays(7), []);

  if (!progress) return <div className="center"><div className="spinner" /></div>;
  const { time, finishes, stickers } = progress;
  const today = dayKey();
  const weekStart = Date.now() - 7 * DAY_MS;
  const weekFinishes = finishes.filter((f) => f.t >= weekStart);
  const perActivity = timeByActivity(time, week);
  const maxAct = Math.max(1, ...perActivity.map(([, s]) => s));
  const perDay = week.map((d) => sum(time[d]));
  const maxDay = Math.max(60, ...perDay);
  const empty = !finishes.length && !Object.keys(time).length;

  return (
    <div className="parent__body parent__body--wide">
      <div className="stats">
        <Stat label="Today" value={minutes(sum(time[today]))} />
        <Stat label="Last 7 days" value={minutes(perDay.reduce((a, b) => a + b, 0))} />
        <Stat label="Finished this week" value={String(weekFinishes.length)} />
        <Stat label="Stickers" value={`${stickerCounts(stickers).size}`} sub={stickers.length ? `${stickers.length} earned in all` : undefined} />
      </div>

      {empty && (
        <p className="parent__hint">
          Nothing yet. Time is counted while your child is playing (and has touched the screen in the last minute
          and a half), and every finished game, traced letter or saved drawing shows up here.
        </p>
      )}

      <section className="card">
        <h2>Play time, last 7 days</h2>
        <div className="days" role="img" aria-label="Minutes played per day">
          {week.map((d, i) => (
            <div key={d} className="days__col">
              <span className="days__bar" style={{ height: `${(perDay[i] / maxDay) * 100}%` }} title={minutes(perDay[i])} />
              <span className="days__label">{new Date(`${d}T12:00`).toLocaleDateString(undefined, { weekday: 'short' })}</span>
              <span className="days__value">{perDay[i] ? Math.round(perDay[i] / 60) : ''}</span>
            </div>
          ))}
        </div>
        {perActivity.length > 0 && (
          <div className="bars">
            {perActivity.map(([id, s]) => {
              const a = findActivity(id);
              return (
                <div key={id} className="bars__row">
                  <span className="bars__name">{a?.title ?? id}</span>
                  <span className="bars__track">
                    <span className="bars__fill" style={{ width: `${(s / maxAct) * 100}%`, background: a?.color ?? 'var(--accent)' }} />
                  </span>
                  <span className="bars__value">{minutes(s)}</span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <Learned finishes={finishes} />

      <section className="card">
        <h2>Recent</h2>
        {finishes.length === 0 ? (
          <p>Finished games will be listed here.</p>
        ) : (
          <ul className="recent">
            {[...finishes].reverse().slice(0, 15).map((f, i) => {
              const sticker = f.sticker ? stickerById(f.sticker) : undefined;
              return (
                <li key={i}>
                  <span className="recent__when">{when(f.t)}</span>
                  <span className="recent__what">
                    <strong>{findActivity(f.activityId)?.title ?? f.activityId}</strong>
                    {f.title ? ` · ${f.title}` : ''}
                  </span>
                  {sticker && (
                    <span className="recent__sticker" title={`Sticker: ${sticker.name}`}>
                      {sticker.emoji}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <Timeline artworks={artworks} />
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="stat">
      <span className="stat__value">{value}</span>
      <span className="stat__label">{label}</span>
      {sub && <span className="stat__sub">{sub}</span>}
    </div>
  );
}

function when(t: number) {
  const d = new Date(t);
  const sameDay = dayKey(d) === dayKey();
  return sameDay
    ? d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
    : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

/** Distinct things finished, per activity (letters traced, topics played, pictures done). */
function Learned({ finishes }: { finishes: Finish[] }) {
  const groups = useMemo(() => {
    const m = new Map<string, Map<string, string>>();
    for (const f of [...finishes].reverse()) {
      const key = f.item ?? f.title ?? '';
      if (!key) continue;
      const g = m.get(f.activityId) ?? new Map<string, string>();
      if (!g.has(key)) g.set(key, labelFor(f));
      m.set(f.activityId, g);
    }
    return activities.filter((a) => m.has(a.id)).map((a) => ({ activity: a, items: [...m.get(a.id)!.values()] }));
  }, [finishes]);

  if (!groups.length) return null;
  return (
    <section className="card">
      <h2>Done so far</h2>
      {groups.map(({ activity, items }) => (
        <div key={activity.id} className="learned">
          <strong>
            {activity.title} <span className="learned__n">{items.length}</span>
          </strong>
          <div className="chips">
            {items.slice(0, 40).map((t) => (
              <span key={t} className="chip chip--static">
                {t}
              </span>
            ))}
            {items.length > 40 && <span className="parent__small">+{items.length - 40} more</span>}
          </div>
        </div>
      ))}
    </section>
  );
}

function labelFor(f: Finish) {
  if (f.activityId === 'trace' && f.item) return f.item;
  // "Space (12 cards)" → "Space"; "Find it: Space (5/8 first try)" → "Space".
  return (f.title ?? f.item ?? '').replace(/^Find it: /, '').replace(/ \(.*\)$/, '');
}

/** The child's saved drawings, grouped by day. */
function Timeline({ artworks }: { artworks: Artwork[] | undefined }) {
  const days = useMemo(() => {
    const m = new Map<string, Artwork[]>();
    for (const a of (artworks ?? []).slice(0, 60)) {
      const k = dayKey(new Date(a.createdAt));
      m.set(k, [...(m.get(k) ?? []), a]);
    }
    return [...m.entries()];
  }, [artworks]);

  return (
    <section className="card">
      <div className="row">
        <h2 style={{ flex: 1 }}>Drawings</h2>
        <BigButton variant="secondary" onClick={() => navigate({ name: 'parent', page: 'gallery' })}>
          Open gallery
        </BigButton>
      </div>
      {days.length === 0 ? (
        <p>Drawings saved with ⭐ appear here, day by day.</p>
      ) : (
        days.map(([d, list]) => (
          <div key={d} className="timeline__day">
            <span className="timeline__date">
              {new Date(`${d}T12:00`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}
            </span>
            <div className="timeline__thumbs">
              {list.map((a) => (
                <Thumb key={a.id} art={a} />
              ))}
            </div>
          </div>
        ))
      )}
    </section>
  );
}

function Thumb({ art }: { art: Artwork }) {
  const url = useMemo(() => URL.createObjectURL(art.png), [art.png]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  return <img className="timeline__thumb" src={url} alt={art.title} title={art.title} />;
}
