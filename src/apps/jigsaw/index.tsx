import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ActivityProps } from '../types';
import { imageUrl, loadImageElement, type LibraryGroup, type LibraryImage } from '../../kit/library';
import { PicturePicker } from '../../kit/library/PicturePicker';
import { useArtworks } from '../../kit/storage';
import { confetti, playSound, speak } from '../../kit/feedback';
import { recordFinish } from '../../kit/progress';
import { BigButton, IconButton } from '../../kit/ui';
import { PicturesIcon } from '../../kit/ui/icons';
import './jigsaw.css';

const SIZES = [
  { n: 2, label: '4 pieces' },
  { n: 3, label: '9 pieces' },
  { n: 4, label: '16 pieces' },
];

/** Jigsaw: any library picture, or one of the child's own drawings, cut into pieces. */
export default function Jigsaw(_: ActivityProps) {
  const artworks = useArtworks();
  const [picked, setPicked] = useState<LibraryImage | null>(null);
  const [grid, setGrid] = useState<number | null>(null);

  // The child's saved drawings make great puzzles.
  const mine: LibraryGroup[] = useMemo(
    () =>
      artworks?.length
        ? [
            {
              id: 'drawings',
              title: 'My drawings',
              emoji: '🎨',
              images: artworks.slice(0, 24).map((a) => ({
                id: `art:${a.id}`,
                title: a.title,
                tags: [],
                src: { kind: 'blob', blob: a.png },
              })),
            },
          ]
        : [],
    [artworks],
  );

  if (picked && grid) {
    return (
      <Puzzle
        key={`${picked.id}-${grid}`}
        image={picked}
        n={grid}
        onPictures={() => {
          setPicked(null);
          setGrid(null);
        }}
        onSize={() => setGrid(null)}
      />
    );
  }
  if (picked) {
    return (
      <div className="jig-size">
        <h1>
          <span aria-hidden>🧩</span> How many pieces?
        </h1>
        <div className="jig-size__options">
          {SIZES.map((s) => (
            <button
              key={s.n}
              type="button"
              className="jig-size__btn"
              onClick={() => {
                playSound('pop');
                speak(s.label);
                setGrid(s.n);
              }}
            >
              <span
                className="jig-size__preview"
                style={{
                  backgroundImage: `url("${imageUrl(picked)}")`,
                  ['--n' as string]: s.n,
                }}
              />
              <span className="jig-size__label">{s.n * s.n}</span>
            </button>
          ))}
        </div>
        <IconButton label="Pick another picture" onClick={() => setPicked(null)}>
          <PicturesIcon />
        </IconButton>
      </div>
    );
  }
  return <PicturePicker title="Jigsaw" emoji="🧩" onPick={setPicked} extraGroups={mine} />;
}

interface Piece {
  row: number;
  col: number;
  placed: boolean;
  /** Position in the tray, as a share of the tray's size (keeps working after a resize). */
  fx: number;
  fy: number;
  z: number;
}

function shuffle(n: number): Piece[] {
  const pieces: Piece[] = [];
  for (let row = 0; row < n; row++)
    for (let col = 0; col < n; col++) pieces.push({ row, col, placed: false, fx: Math.random(), fy: Math.random(), z: 1 });
  return pieces;
}

function Puzzle({
  image,
  n,
  onPictures,
  onSize,
}: {
  image: LibraryImage;
  n: number;
  onPictures: () => void;
  onSize: () => void;
}) {
  const url = imageUrl(image);
  const [aspect, setAspect] = useState<number>();
  const [pieces, setPieces] = useState(() => shuffle(n));
  const [area, setArea] = useState<{ w: number; h: number }>();
  const areaRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ i: number; dx: number; dy: number; x: number; y: number; id: number } | null>(null);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const topZ = useRef(2);
  const done = pieces.every((p) => p.placed);

  useEffect(() => {
    loadImageElement(url).then((el) => setAspect((el.naturalWidth || 1) / (el.naturalHeight || 1)));
  }, [url]);

  useLayoutEffect(() => {
    const el = areaRef.current!;
    const ro = new ResizeObserver(() => setArea({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (done) {
      confetti();
      playSound('cheer');
      speak(`You did it! ${image.title}!`);
      void recordFinish('jigsaw', { item: `${image.id}#${n}`, title: `${image.title} (${n * n} pieces)` });
    }
  }, [done, image.id, image.title, n]);

  // Layout: board on one side, tray of loose pieces on the other.
  const layout = useMemo(() => {
    if (!area || !aspect) return null;
    const landscape = area.w >= area.h;
    const gap = 24;
    // Leave the tray room for at least one loose piece beside (or below) the board.
    const boardMaxW = landscape ? Math.min(area.w * 0.58, (area.w - gap) / (1 + 1 / n)) : area.w;
    const boardMaxH = landscape ? area.h : Math.min(area.h * 0.55, (area.h - gap) / (1 + 1 / n));
    let bw = Math.min(boardMaxW, boardMaxH * aspect);
    let bh = bw / aspect;
    bw = Math.floor(bw);
    bh = Math.floor(bh);
    const board = landscape ? { x: 0, y: (area.h - bh) / 2, w: bw, h: bh } : { x: (area.w - bw) / 2, y: 0, w: bw, h: bh };
    const pw = bw / n;
    const ph = bh / n;
    const tray = landscape
      ? { x: bw + gap, y: 0, w: Math.max(0, area.w - bw - gap - pw), h: Math.max(0, area.h - ph) }
      : { x: 0, y: bh + gap, w: Math.max(0, area.w - pw), h: Math.max(0, area.h - bh - gap - ph) };
    return { board, tray, pw, ph };
  }, [area, aspect, n]);

  const posOf = (p: Piece) => {
    const L = layout!;
    if (p.placed) return { x: L.board.x + p.col * L.pw, y: L.board.y + p.row * L.ph };
    return { x: L.tray.x + p.fx * L.tray.w, y: L.tray.y + p.fy * L.tray.h };
  };

  const onDown = (i: number) => (e: React.PointerEvent<HTMLDivElement>) => {
    const p = pieces[i];
    if (p.placed || drag.current || !layout) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* synthetic events */
    }
    const pos = posOf(p);
    const rect = areaRef.current!.getBoundingClientRect();
    drag.current = { i, id: e.pointerId, dx: e.clientX - rect.left - pos.x, dy: e.clientY - rect.top - pos.y, x: pos.x, y: pos.y };
    setPieces((ps) => ps.map((q, j) => (j === i ? { ...q, z: ++topZ.current } : q)));
    setDragPos(pos);
    playSound('tap');
  };

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const rect = areaRef.current!.getBoundingClientRect();
    d.x = e.clientX - rect.left - d.dx;
    d.y = e.clientY - rect.top - d.dy;
    setDragPos({ x: d.x, y: d.y });
  };

  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId || !layout) return;
    drag.current = null;
    setDragPos(null);
    const p = pieces[d.i];
    const L = layout;
    const tx = L.board.x + p.col * L.pw;
    const ty = L.board.y + p.row * L.ph;
    const close = Math.hypot(d.x - tx, d.y - ty) < Math.min(L.pw, L.ph) * 0.35;
    setPieces((ps) =>
      ps.map((q, j) => {
        if (j !== d.i) return q;
        if (close) return { ...q, placed: true, z: 0 };
        // Dropped elsewhere: stay where it was let go (kept inside the play area).
        const fx = L.tray.w ? Math.min(1, Math.max(0, (d.x - L.tray.x) / L.tray.w)) : 0;
        const fy = L.tray.h ? Math.min(1, Math.max(0, (d.y - L.tray.y) / L.tray.h)) : 0;
        const inTray = d.x >= L.tray.x - L.pw / 2 && d.y >= L.tray.y - L.ph / 2;
        return inTray ? { ...q, fx, fy } : q;
      }),
    );
    if (close) playSound('pop');
  };

  return (
    <div className="jig">
      <div className="jig__area" ref={areaRef}>
        {layout && (
          <>
            <div
              className="jig__board"
              style={{
                left: layout.board.x,
                top: layout.board.y,
                width: layout.board.w,
                height: layout.board.h,
                backgroundImage: `url("${url}")`,
                ['--n' as string]: n,
              }}
            />
            {pieces.map((p, i) => {
              const dragging = drag.current?.i === i && dragPos;
              const pos = dragging ? dragPos : posOf(p);
              return (
                <div
                  key={`${p.row}-${p.col}`}
                  className={`jig__piece ${p.placed ? 'is-placed' : ''} ${dragging ? 'is-dragging' : ''}`}
                  style={{
                    left: pos.x,
                    top: pos.y,
                    width: layout.pw,
                    height: layout.ph,
                    zIndex: dragging ? 999 : p.z,
                    backgroundImage: `url("${url}")`,
                    backgroundSize: `${layout.board.w}px ${layout.board.h}px`,
                    backgroundPosition: `${-p.col * layout.pw}px ${-p.row * layout.ph}px`,
                  }}
                  onPointerDown={onDown(i)}
                  onPointerMove={onMove}
                  onPointerUp={onUp}
                  onPointerCancel={onUp}
                />
              );
            })}
          </>
        )}
        {!layout && <div className="center"><div className="spinner" /></div>}
      </div>
      <aside className="jig__side">
        <IconButton label="Pick another picture" onClick={onPictures}>
          <PicturesIcon />
        </IconButton>
        <IconButton label="Change number of pieces" onClick={onSize}>
          <span aria-hidden style={{ fontSize: '1.8rem' }}>🧩</span>
        </IconButton>
      </aside>
      {done && (
        <div className="done-bar">
          <BigButton
            onClick={() => {
              playSound('pop');
              setPieces(shuffle(n));
            }}
          >
            Play again
          </BigButton>
          <BigButton variant="secondary" onClick={onPictures}>
            New picture
          </BigButton>
        </div>
      )}
    </div>
  );
}
