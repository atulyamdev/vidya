/** How a picture is turned into dots. Tuned per picture in the parent zone. */
export interface DotSettings {
  /** Gap between dots, in pixels on a 512 px working image (bigger = fewer dots). */
  spacing: number;
  /** 0–100: how faint a line or edge still counts (bigger = more detail, more dots). */
  detail: number;
  /** 'lines' for drawings/outlines, 'edges' for photos and clip art, 'auto' to guess. */
  mode: 'auto' | 'lines' | 'edges';
  /** Show the outline faintly under the dots (easier tracing, and the fill stays inside it). */
  guide: boolean;
}

export const DEFAULT_DOTS: DotSettings = { spacing: 18, detail: 50, mode: 'auto', guide: false };

export interface LibraryImage {
  id: string;
  title: string;
  tags: string[];
  /** Set for built-in pictures; absent for pictures a parent added. */
  packId?: string;
  src: { kind: 'url'; url: string } | { kind: 'blob'; blob: Blob };
  credit?: string;
  license?: string;
  sourceUrl?: string;
  createdAt?: number;
  dots?: Partial<DotSettings>;
  /** Short child-friendly facts, read aloud in Flashcards. */
  facts?: string[];
}

export interface PackItem {
  id: string;
  title: string;
  file: string;
  tags: string[];
  facts?: string[];
}

export interface Pack {
  id: string;
  title: string;
  emoji: string;
  items: PackItem[];
}
