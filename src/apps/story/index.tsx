import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import type { ActivityProps } from '../types';
import { confetti, playSound, speak } from '../../kit/feedback';
import { recordFinish } from '../../kit/progress';
import { STICKER_PAGES, type StickerPage } from '../../kit/progress/stickers';
import { activityStore, saveArtwork } from '../../kit/storage';
import { IconButton } from '../../kit/ui';
import { PicturesIcon, StarIcon, TrashIcon } from '../../kit/ui/icons';
import { H, SCENES, W, sceneUrl, type Scene } from './scenes';
import './story.css';

interface Item {
  id: number;
  emoji: string;
  name: string;
  /** Centre, as a share of the scene's width and height. */
  x: number;
  y: number;
  /** Height as a share of the scene's width. */
  size: number;
  flip: boolean;
}

interface Wip {
  scene: string;
  items: Item[];
}

const MAX_ITEMS = 40;
const SIZES = [0.06, 0.09, 0.13, 0.18, 0.25];
/** Where new stickers appear, in turn, so they don't land on top of each other. */
const DROP_SPOTS: [number, number][] = [[0.5, 0.55], [0.28, 0.6], [0.72, 0.6], [0.38, 0.35], [0.62, 0.35]];
const EMOJI_FONT = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

const local = (id: string, title: string, emoji: string, list: [string, string][]): StickerPage => ({
  id,
  title,
  emoji,
  stickers: list.map(([e, name]) => ({ id: `${id}:${name}`, emoji: e, name })),
});

/** Sticker pages for stories: people and places first, then the sticker-book pages. */
const TRAY: StickerPage[] = [
  local('people', 'People', '🧒', [
    ['👧', 'Girl'], ['👦', 'Boy'], ['👩', 'Mum'], ['👨', 'Dad'], ['👵', 'Granny'], ['👴', 'Grandad'], ['👶', 'Baby'],
    ['🧚', 'Fairy'], ['🦸', 'Superhero'], ['🧙', 'Wizard'], ['👸', 'Princess'], ['🤴', 'Prince'], ['🧜', 'Mermaid'], ['🧑‍🚒', 'Firefighter'],
  ]),
  local('places', 'Places', '🏠', [
    ['🏠', 'House'], ['🏰', 'Castle'], ['⛺', 'Tent'], ['🌳', 'Tree'], ['🌲', 'Pine tree'], ['🌷', 'Tulip'], ['🌴', 'Palm tree'],
    ['🪨', 'Rock'], ['☁️', 'Cloud'], ['🌧️', 'Rain'], ['❄️', 'Snowflake'], ['🔥', 'Campfire'], ['🌊', 'Wave'], ['🗻', 'Mountain'],
  ]),
  ...STICKER_PAGES,
];

const store = activityStore('story');

/** Story builder: choose a background, then place, move, size and flip stickers on it. */
export default function Story(_: ActivityProps) {
  const [wip, setWip] = useState<Wip | null | undefined>(undefined);
  /** Stickers carried over when the child switches background. */
  const carry = useRef<Item[]>([]);

  useEffect(() => {
    void store.get<Wip>('wip').then((w) => setWip(w && SCENES.some((s) => s.id === w.scene) ? w : null));
  }, []);

  if (wip === undefined) return null;
  if (!wip) {
    return (
      <div className="choose">
        <h1>📖 Make a story</h1>
        <div className="story-scenes">
          {SCENES.map((s) => (
            <button
              key={s.id}
              type="button"
              className="story-scene"
              onClick={() => {
                playSound('pop');
                speak(s.title);
                const w = { scene: s.id, items: carry.current };
                setWip(w);
                void store.set('wip', w);
              }}
            >
              <img src={sceneUrl(s)} alt="" draggable={false} />
              <span>
                {s.emoji} {s.title}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }
  const scene = SCENES.find((s) => s.id === wip.scene)!;
  return (
    <Board
      scene={scene}
      initial={wip.items}
      onBack={(items) => {
        carry.current = items;
        setWip(null);
      }}
    />
  );
}

function Board({ scene, initial, onBack }: { scene: Scene; initial: Item[]; onBack: (items: Item[]) => void }) {
  const [items, setItems] = useState<Item[]>(initial);
  const [selected, setSelected] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const area = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; pointer: number; dx: number; dy: number } | null>(null);
  const nextId = useRef(Math.max(0, ...initial.map((it) => it.id)) + 1);
  const sel = items.find((it) => it.id === selected);

  // Keep the work in progress, so a story survives going Home.
  useEffect(() => {
    void store.set('wip', { scene: scene.id, items });
  }, [items, scene.id]);

  const update = (id: number, patch: Partial<Item>) => setItems((list) => list.map((it) => (it.id === id ? { ...it, ...patch } : it)));

  const add = (emoji: string, name: string) => {
    if (items.length >= MAX_ITEMS) {
      playSound('oops');
      return;
    }
    playSound('pop');
    speak(name);
    const id = nextId.current++;
    // Stagger new stickers a little so they don't land exactly on top of each other.
    const [x, y] = DROP_SPOTS[id % DROP_SPOTS.length];
    setItems((list) => [...list, { id, emoji, name, x, y, size: SIZES[2], flip: false }]);
    setSelected(id);
  };

  const onItemDown = (e: RPointerEvent, it: Item) => {
    e.stopPropagation();
    const r = area.current!.getBoundingClientRect();
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      // Moves still reach the scene, which handles them.
    }
    drag.current = { id: it.id, pointer: e.pointerId, dx: (e.clientX - r.left) / r.width - it.x, dy: (e.clientY - r.top) / r.height - it.y };
    setSelected(it.id);
    // Bring it to the front.
    setItems((list) => [...list.filter((x) => x.id !== it.id), it]);
  };

  const onMove = (e: RPointerEvent) => {
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId) return;
    const r = area.current!.getBoundingClientRect();
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    update(d.id, { x: clamp((e.clientX - r.left) / r.width - d.dx), y: clamp((e.clientY - r.top) / r.height - d.dy) });
  };

  const onUp = (e: RPointerEvent) => {
    if (drag.current?.pointer === e.pointerId) drag.current = null;
  };

  const resize = (step: number) => {
    if (!sel) return;
    const k = SIZES.findIndex((s) => s >= sel.size - 0.001);
    const n = Math.min(SIZES.length - 1, Math.max(0, (k < 0 ? 2 : k) + step));
    playSound('tap');
    update(sel.id, { size: SIZES[n] });
  };

  const save = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;
    const bg = new Image();
    bg.src = sceneUrl(scene);
    await bg.decode().catch(() => undefined);
    ctx.drawImage(bg, 0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const it of items) {
      ctx.save();
      ctx.translate(it.x * W, it.y * H);
      if (it.flip) ctx.scale(-1, 1);
      ctx.font = `${Math.round(it.size * W)}px ${EMOJI_FONT}`;
      ctx.fillText(it.emoji, 0, 0);
      ctx.restore();
    }
    const png = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));
    if (!png) return;
    await saveArtwork({ activityId: 'story', title: `Story: ${scene.title}`, png });
    confetti();
    playSound('cheer');
    speak('What a story! I saved your picture.');
    void recordFinish('story', { item: scene.id, title: `Story: ${scene.title}` });
  };

  const tray = TRAY[page];

  return (
    <div className="story">
      <div className="story__stage">
        <div
          ref={area}
          className="story__scene"
          style={{ backgroundImage: `url("${sceneUrl(scene)}")` }}
          onPointerDown={() => setSelected(null)}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          {items.map((it) => (
            <span
              key={it.id}
              className={`story__item ${it.id === selected ? 'is-selected' : ''}`}
              style={{ left: `${it.x * 100}%`, top: `${it.y * 100}%`, fontSize: `${it.size * 100}cqw`, transform: `translate(-50%, -50%) scaleX(${it.flip ? -1 : 1})` }}
              onPointerDown={(e) => onItemDown(e, it)}
              role="img"
              aria-label={it.name}
            >
              {it.emoji}
            </span>
          ))}
          {items.length === 0 && <div className="story__hint" aria-hidden>👉 Tap a sticker to add it</div>}
        </div>
      </div>

      <div className="story__panel">
        <div className={`story__tools ${sel ? '' : 'is-idle'}`} aria-label="Change the sticker">
          <button type="button" className="story__tool" disabled={!sel} onClick={() => resize(-1)} aria-label="Smaller">
            <span className="story__tool-small">➖</span>
          </button>
          <button type="button" className="story__tool" disabled={!sel} onClick={() => resize(1)} aria-label="Bigger">
            ➕
          </button>
          <button type="button" className="story__tool" disabled={!sel} onClick={() => sel && (playSound('tap'), update(sel.id, { flip: !sel.flip }))} aria-label="Turn around">
            ↔️
          </button>
          <button
            type="button"
            className="story__tool"
            disabled={!sel}
            onClick={() => {
              if (!sel) return;
              playSound('undo');
              setItems((list) => list.filter((x) => x.id !== sel.id));
              setSelected(null);
            }}
            aria-label="Take it away"
          >
            ✖️
          </button>
        </div>

        <div className="story__tabs" role="tablist" aria-label="Sticker pages">
          {TRAY.map((p, k) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={k === page}
              aria-label={p.title}
              className="story__tab"
              onClick={() => {
                playSound('tap');
                setPage(k);
              }}
            >
              {p.emoji}
            </button>
          ))}
        </div>
        <div className="story__tray">
          {tray.stickers.map((s) => (
            <button key={s.id} type="button" className="story__sticker" onClick={() => add(s.emoji, s.name)} aria-label={s.name}>
              {s.emoji}
            </button>
          ))}
        </div>

        <div className="story__actions">
          <IconButton label="Choose another background" onClick={() => onBack(items)}>
            <PicturesIcon />
          </IconButton>
          <IconButton
            label="Start again"
            onClick={() => {
              playSound('undo');
              setItems([]);
              setSelected(null);
            }}
          >
            <TrashIcon />
          </IconButton>
          <IconButton label="Save my story" className="story__save" onClick={() => void save()} disabled={items.length === 0}>
            <StarIcon />
          </IconButton>
        </div>
      </div>
    </div>
  );
}
