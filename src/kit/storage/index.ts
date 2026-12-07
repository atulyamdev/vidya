import { createStore, get, set } from 'idb-keyval';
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
}

const DEFAULT_SETTINGS: Settings = { soundOn: true, hiddenActivities: [] };
const SETTINGS_KEY = 'settings';

let cache: Settings | undefined;
const listeners = new Set<(s: Settings) => void>();

export async function loadSettings(): Promise<Settings> {
  if (!cache) cache = { ...DEFAULT_SETTINGS, ...((await get<Partial<Settings>>(SETTINGS_KEY, kv)) ?? {}) };
  return cache;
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
  };
}

/** Ask the browser not to evict our data when the disk gets full. */
export async function requestPersistentStorage(): Promise<boolean> {
  return (await navigator.storage?.persist?.()) ?? false;
}
