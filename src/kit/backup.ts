import { clear, createStore, entries, setMany } from 'idb-keyval';

/**
 * Backup and restore of everything Vidya keeps on the device, as one JSON file:
 * settings, saved work, the parent's pictures, dot settings, drawings and progress.
 * Pictures are stored inside the file (base64), so one file is a complete copy.
 */
const STORES: [db: string, store: string][] = [
  ['vidya', 'kv'],
  ['vidya-library', 'images'],
  ['vidya-library-dots', 'dots'],
  ['vidya-art', 'artworks'],
  ['vidya-progress', 'kv'],
];

export interface BackupFile {
  app: 'vidya';
  format: 1;
  version: string;
  createdAt: string;
  stores: Record<string, [unknown, unknown][]>;
}

export interface BackupSummary {
  createdAt: Date;
  version: string;
  pictures: number;
  drawings: number;
  stickers: number;
  bytes: number;
}

type Encoded = { $blob: string; data: string };

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',', 2)[1] ?? '');
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

function base64ToBlob(data: string, type: string): Blob {
  const bin = atob(data);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type });
}

async function encode(v: unknown): Promise<unknown> {
  if (v instanceof Blob) return { $blob: v.type || 'application/octet-stream', data: await blobToBase64(v) } satisfies Encoded;
  if (Array.isArray(v)) return Promise.all(v.map(encode));
  if (v && typeof v === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) out[k] = await encode(x);
    return out;
  }
  return v;
}

function decode(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(decode);
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    if (typeof o.$blob === 'string' && typeof o.data === 'string' && Object.keys(o).length === 2) return base64ToBlob(o.data, o.$blob);
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(o)) out[k] = decode(x);
    return out;
  }
  return v;
}

const storeName = ([db, s]: [string, string]) => `${db}/${s}`;

export async function createBackup(): Promise<Blob> {
  const file: BackupFile = { app: 'vidya', format: 1, version: __APP_VERSION__, createdAt: new Date().toISOString(), stores: {} };
  for (const pair of STORES) {
    const rows = await entries(createStore(...pair));
    file.stores[storeName(pair)] = (await encode(rows)) as [unknown, unknown][];
  }
  return new Blob([JSON.stringify(file)], { type: 'application/json' });
}

export function backupFileName(d = new Date()) {
  return `vidya-backup-${d.toISOString().slice(0, 10)}.json`;
}

/**
 * Save the backup. Chrome's save dialog lets the parent pick a folder, including
 * Google Drive on a Chromebook; older browsers just download it.
 */
export async function saveBackup(blob: Blob): Promise<'saved' | 'downloaded' | 'cancelled'> {
  const picker = (window as unknown as { showSaveFilePicker?: (o: unknown) => Promise<FileSystemFileHandle> }).showSaveFilePicker;
  if (picker) {
    try {
      const handle = await picker({
        suggestedName: backupFileName(),
        types: [{ description: 'Vidya backup', accept: { 'application/json': ['.json'] } }],
      });
      const w = await handle.createWritable();
      await w.write(blob);
      await w.close();
      return 'saved';
    } catch (e) {
      if ((e as DOMException)?.name === 'AbortError') return 'cancelled';
      // Fall back to a plain download below.
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = backupFileName();
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return 'downloaded';
}

/** Read and check a backup file without changing anything. */
export async function readBackup(file: File): Promise<{ data: BackupFile; summary: BackupSummary }> {
  let data: BackupFile;
  try {
    data = JSON.parse(await file.text());
  } catch {
    throw new Error("That file isn't a Vidya backup.");
  }
  if (data?.app !== 'vidya' || data.format !== 1 || typeof data.stores !== 'object') throw new Error("That file isn't a Vidya backup.");
  const rows = (name: string) => data.stores[name] ?? [];
  const progress = new Map(rows('vidya-progress/kv') as [string, unknown][]);
  return {
    data,
    summary: {
      createdAt: new Date(data.createdAt),
      version: data.version,
      pictures: rows('vidya-library/images').length,
      drawings: rows('vidya-art/artworks').length,
      stickers: ((progress.get('stickers') as unknown[]) ?? []).length,
      bytes: file.size,
    },
  };
}

/** Replace everything on this device with the backup. Reload the page afterwards. */
export async function restoreBackup(data: BackupFile) {
  for (const pair of STORES) {
    const rows = data.stores[storeName(pair)];
    if (!rows) continue;
    const store = createStore(...pair);
    await clear(store);
    await setMany(decode(rows) as [IDBValidKey, unknown][], store);
  }
}
