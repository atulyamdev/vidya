import { createStore, del, entries, get, set } from 'idb-keyval';
import { useEffect, useState } from 'react';
import { PACKS } from './packs';
import { DEFAULT_DOTS, type DotSettings, type LibraryImage, type Pack } from './types';

export * from './types';
export { PACKS };

/**
 * The shared picture library: built-in packs plus pictures a parent added.
 * Every activity reads pictures from here; only the parent zone adds or removes them.
 */
const images = createStore('vidya-library', 'images');
/** Dot-setting overrides for built-in pictures (parent pictures keep theirs inline). */
const overrides = createStore('vidya-library-dots', 'dots');

const listeners = new Set<() => void>();
const changed = () => listeners.forEach((fn) => fn());

function packImage(pack: Pack, item: Pack['items'][number], dots?: Partial<DotSettings>): LibraryImage {
  return {
    id: `pack:${pack.id}:${item.id}`,
    title: item.title,
    tags: item.tags,
    packId: pack.id,
    facts: item.facts,
    src: { kind: 'url', url: `${import.meta.env.BASE_URL}packs/${pack.id}/${item.file}` },
    dots,
  };
}

export interface LibraryGroup {
  id: string;
  title: string;
  emoji: string;
  images: LibraryImage[];
}

/** Everything in the library, grouped: the parent's own pictures first, then each pack. */
export async function loadLibrary(): Promise<LibraryGroup[]> {
  const [mine, overrideEntries] = await Promise.all([
    entries<string, LibraryImage>(images),
    entries<string, Partial<DotSettings>>(overrides),
  ]);
  const dotsFor = new Map(overrideEntries);
  const own = mine.map(([, img]) => img).sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
  const groups: LibraryGroup[] = PACKS.map((p) => ({
    id: p.id,
    title: p.title,
    emoji: p.emoji,
    images: p.items.map((it) => packImage(p, it, dotsFor.get(`pack:${p.id}:${it.id}`))),
  }));
  if (own.length) groups.unshift({ id: 'mine', title: 'My pictures', emoji: '⭐', images: own });
  return groups;
}

export async function getImage(id: string): Promise<LibraryImage | undefined> {
  if (id.startsWith('pack:')) {
    const [, packId, itemId] = id.split(':');
    const pack = PACKS.find((p) => p.id === packId);
    const item = pack?.items.find((i) => i.id === itemId);
    return pack && item ? packImage(pack, item, await get(id, overrides)) : undefined;
  }
  return get<LibraryImage>(id, images);
}

export async function addImage(img: Omit<LibraryImage, 'id' | 'createdAt'>): Promise<LibraryImage> {
  const full: LibraryImage = { ...img, id: crypto.randomUUID(), createdAt: Date.now() };
  await set(full.id, full, images);
  changed();
  return full;
}

export async function updateImage(id: string, patch: Partial<Pick<LibraryImage, 'title' | 'tags' | 'dots'>>) {
  if (id.startsWith('pack:')) {
    if (patch.dots) await set(id, patch.dots, overrides);
  } else {
    const current = await get<LibraryImage>(id, images);
    if (current) await set(id, { ...current, ...patch }, images);
  }
  changed();
}

export async function removeImage(id: string) {
  if (id.startsWith('pack:')) await del(id, overrides);
  else await del(id, images);
  const url = objectUrls.get(id);
  if (url) URL.revokeObjectURL(url);
  objectUrls.delete(id);
  changed();
}

export function dotSettings(img: LibraryImage): DotSettings {
  return { ...DEFAULT_DOTS, ...img.dots };
}

const objectUrls = new Map<string, string>();

/** A URL an <img> or canvas can load, for either kind of picture. */
export function imageUrl(img: LibraryImage): string {
  if (img.src.kind === 'url') return img.src.url;
  let url = objectUrls.get(img.id);
  if (!url) {
    url = URL.createObjectURL(img.src.blob);
    objectUrls.set(img.id, url);
  }
  return url;
}

export function loadImageElement(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const el = new Image();
    el.decoding = 'async';
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error(`Could not load picture: ${url}`));
    el.src = url;
  });
}

/** React hook: the grouped library, refreshed whenever it changes. */
export function useLibrary(): LibraryGroup[] | undefined {
  const [groups, setGroups] = useState<LibraryGroup[]>();
  useEffect(() => {
    let alive = true;
    const refresh = () => loadLibrary().then((g) => alive && setGroups(g));
    refresh();
    listeners.add(refresh);
    return () => {
      alive = false;
      listeners.delete(refresh);
    };
  }, []);
  return groups;
}

/**
 * Shrink big pictures before storing them (keeps the Chromebook's storage small).
 * SVGs are kept as they are.
 */
export async function prepareForLibrary(blob: Blob, maxSide = 1600): Promise<Blob> {
  if (blob.type === 'image/svg+xml') return blob;
  const url = URL.createObjectURL(blob);
  try {
    const el = await loadImageElement(url);
    const scale = Math.min(1, maxSide / Math.max(el.naturalWidth, el.naturalHeight));
    if (scale === 1 && blob.size < 1_500_000) return blob;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(el.naturalWidth * scale);
    canvas.height = Math.round(el.naturalHeight * scale);
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(el, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((res, rej) =>
      canvas.toBlob((b) => (b ? res(b) : rej(new Error('Could not shrink picture'))), 'image/webp', 0.9),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}
