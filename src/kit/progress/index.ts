import { createStore, entries, get, update } from 'idb-keyval';
import { useEffect, useState } from 'react';
import { ALL_STICKERS, stickerById, type StickerDef } from './stickers';

export * from './stickers';

/**
 * What the child has done: finished games, stickers earned, time played.
 * Stays on the Chromebook (included in backups). Shown to parents on the Progress page.
 */
const store = createStore('vidya-progress', 'kv');

export interface Finish {
  t: number;
  activityId: string;
  /** What was finished: a picture id, a letter, a topic… */
  item?: string;
  title?: string;
  sticker?: string;
}

export interface EarnedSticker {
  id: string;
  t: number;
  activityId: string;
}

/** Seconds played, per day ("2026-12-07") and per activity. */
export type PlayTime = Record<string, Record<string, number>>;

export interface Progress {
  finishes: Finish[];
  stickers: EarnedSticker[];
  time: PlayTime;
}

const MAX_FINISHES = 3000;
/** The same thing finished again this soon gives no new sticker (no ⭐-spamming). */
const STICKER_COOLDOWN_MS = 20 * 60 * 1000;

type Listener = () => void;
const listeners = new Set<Listener>();
const changed = () => listeners.forEach((fn) => fn());

const stickerListeners = new Set<(s: StickerDef) => void>();
/** Called with each newly earned sticker (the shell shows a pop-up). */
export function onSticker(fn: (s: StickerDef) => void) {
  stickerListeners.add(fn);
  return () => void stickerListeners.delete(fn);
}

export function dayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function pickSticker(owned: EarnedSticker[]): StickerDef {
  const have = new Set(owned.map((s) => s.id));
  const fresh = ALL_STICKERS.filter((s) => !have.has(s.id));
  const pool = fresh.length ? fresh : ALL_STICKERS;
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Record that the child finished something. Usually earns a sticker, which the
 * shell announces after the activity's own celebration.
 */
export async function recordFinish(activityId: string, info: { item?: string; title?: string } = {}): Promise<StickerDef | null> {
  const now = Date.now();
  const finishes = (await get<Finish[]>('finishes', store)) ?? [];
  const recent = finishes.some(
    (f) => f.sticker && f.activityId === activityId && f.item === info.item && now - f.t < STICKER_COOLDOWN_MS,
  );
  let sticker: StickerDef | null = null;
  if (!recent) {
    await update<EarnedSticker[]>(
      'stickers',
      (old = []) => {
        sticker = pickSticker(old);
        return [...old, { id: sticker.id, t: now, activityId }];
      },
      store,
    );
  }
  const s = sticker as StickerDef | null;
  await update<Finish[]>(
    'finishes',
    (old = []) => [...old, { t: now, activityId, ...info, sticker: s?.id }].slice(-MAX_FINISHES),
    store,
  );
  changed();
  if (s) setTimeout(() => stickerListeners.forEach((fn) => fn(s)), 2200);
  return s;
}

/** Add play time (seconds) to today's total for an activity. */
export async function addPlayTime(activityId: string, seconds: number) {
  if (seconds <= 0) return;
  const day = dayKey();
  await update<PlayTime>(
    'time',
    (old = {}) => ({ ...old, [day]: { ...old[day], [activityId]: (old[day]?.[activityId] ?? 0) + seconds } }),
    store,
  );
  changed();
}

export async function loadProgress(): Promise<Progress> {
  const all = new Map(await entries(store));
  return {
    finishes: (all.get('finishes') as Finish[]) ?? [],
    stickers: (all.get('stickers') as EarnedSticker[]) ?? [],
    time: (all.get('time') as PlayTime) ?? {},
  };
}

/** React hook: progress, re-loaded whenever it changes. */
export function useProgress(): Progress | undefined {
  const [p, setP] = useState<Progress>();
  useEffect(() => {
    let alive = true;
    const refresh = () => loadProgress().then((v) => alive && setP(v));
    refresh();
    listeners.add(refresh);
    return () => {
      alive = false;
      listeners.delete(refresh);
    };
  }, []);
  return p;
}

/** Stickers owned, with how many of each, in catalogue order. */
export function stickerCounts(earned: EarnedSticker[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const e of earned) if (stickerById(e.id)) m.set(e.id, (m.get(e.id) ?? 0) + 1);
  return m;
}

/**
 * Counts play time for the activity on screen: only while the page is visible and the
 * child has touched it in the last 90 seconds (so a forgotten screen doesn't count).
 */
export function usePlayTime(activityId: string | undefined) {
  useEffect(() => {
    if (!activityId) return;
    let lastTouch = Date.now();
    let pending = 0;
    const TICK = 5;
    const touch = () => (lastTouch = Date.now());
    const tick = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastTouch < 90_000) pending += TICK;
      if (pending >= 60) flush();
    };
    const flush = () => {
      const s = pending;
      pending = 0;
      void addPlayTime(activityId, s);
    };
    const timer = window.setInterval(tick, TICK * 1000);
    window.addEventListener('pointerdown', touch, true);
    const onHide = () => document.visibilityState === 'hidden' && flush();
    document.addEventListener('visibilitychange', onHide);
    return () => {
      clearInterval(timer);
      window.removeEventListener('pointerdown', touch, true);
      document.removeEventListener('visibilitychange', onHide);
      flush();
    };
  }, [activityId]);
}
