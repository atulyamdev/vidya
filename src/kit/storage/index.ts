import { createStore, del, get, set, values } from 'idb-keyval';
import { useEffect, useState } from 'react';

/**
 * On-device storage (IndexedDB). Nothing here ever leaves the Chromebook.
 * Activities get their own namespaced key-value area via `activityStore(id)`.
 */
const kv = createStore('vidya', 'kv');

export interface Settings {
  /** SHA-256 of the parent PIN; absent until a parent creates one. */
  pinHash?: string;
  soundOn: boolean;
  /** Activity ids a parent has hidden from the launcher. */
  hiddenActivities: string[];
  /** Show a Print button in the drawing activities (the print dialog still asks first). */
  kidPrint: boolean;
  /** voiceURI of the read-aloud voice; absent = the best on-device voice. */
  voice?: string;
  /** Read-aloud speed (1 = normal). */
  speechRate?: number;
  /** When the parent last saved a backup file. */
  lastBackupAt?: number;
}

const DEFAULT_SETTINGS: Settings = { soundOn: true, hiddenActivities: [], kidPrint: true };
const SETTINGS_KEY = 'settings';

let cache: Settings | undefined;
const listeners = new Set<(s: Settings) => void>();

export async function loadSettings(): Promise<Settings> {
  if (!cache) cache = { ...DEFAULT_SETTINGS, ...((await get<Partial<Settings>>(SETTINGS_KEY, kv)) ?? {}) };
  return cache;
}

/** Settings without waiting (defaults until the first load finishes). */
export function currentSettings(): Settings {
  return cache ?? DEFAULT_SETTINGS;
}

export async function updateSettings(patch: Partial<Settings>): Promise<Settings> {
  const next = { ...(await loadSettings()), ...patch };
  cache = next;
  await set(SETTINGS_KEY, next, kv);
  listeners.forEach((fn) => fn(next));
  return next;
}

/** React hook: current settings (undefined while loading), re-rendering on change. */
export function useSettings(): Settings | undefined {
  const [settings, setSettings] = useState<Settings | undefined>(cache);
  useEffect(() => {
    let alive = true;
    loadSettings().then((s) => alive && setSettings(s));
    listeners.add(setSettings);
    return () => {
      alive = false;
      listeners.delete(setSettings);
    };
  }, []);
  return settings;
}

/** A private key-value area for one activity (saved progress, artwork ids…). */
export function activityStore(activityId: string) {
  const prefix = `app:${activityId}:`;
  return {
    get: <T>(key: string) => get<T>(prefix + key, kv),
    set: <T>(key: string, value: T) => set(prefix + key, value, kv),
    del: (key: string) => del(prefix + key, kv),
  };
}

/** Ask the browser not to evict our data when the disk gets full. */
export async function requestPersistentStorage(): Promise<boolean> {
  return (await navigator.storage?.persist?.()) ?? false;
}

/* ---------- Artwork gallery ---------- */

const art = createStore('vidya-art', 'artworks');

export interface Artwork {
  id: string;
  activityId: string;
  /** Library picture it was drawn from. */
  imageId?: string;
  title: string;
  createdAt: number;
  png: Blob;
}

const artListeners = new Set<() => void>();

export async function saveArtwork(a: Omit<Artwork, 'id' | 'createdAt'>): Promise<Artwork> {
  const full: Artwork = { ...a, id: crypto.randomUUID(), createdAt: Date.now() };
  await set(full.id, full, art);
  artListeners.forEach((fn) => fn());
  return full;
}

export async function deleteArtwork(id: string) {
  await del(id, art);
  artListeners.forEach((fn) => fn());
}

/** React hook: all saved artwork, newest first. */
export function useArtworks(): Artwork[] | undefined {
  const [list, setList] = useState<Artwork[]>();
  useEffect(() => {
    let alive = true;
    const refresh = () =>
      values<Artwork>(art).then((all) => alive && setList(all.sort((a, b) => b.createdAt - a.createdAt)));
    refresh();
    artListeners.add(refresh);
    return () => {
      alive = false;
      artListeners.delete(refresh);
    };
  }, []);
  return list;
}
