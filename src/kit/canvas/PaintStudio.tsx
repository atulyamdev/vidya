import { useLayoutEffect, useRef, useState, type ReactNode, type Ref, useImperativeHandle } from 'react';
import { DrawingBoard, type DrawingBoardHandle, type LayerPainter, type Tool } from './DrawingBoard';
import { ColorChooser } from './ColorChooser';
import { activityStore, saveArtwork, useSettings } from '../storage';
import { printImage } from '../print';
import { confetti, playSound, speak } from '../feedback';
import { recordFinish } from '../progress';
import { IconButton } from '../ui';
import { BucketIcon, EraserIcon, PicturesIcon, PrinterIcon, StarIcon, TrashIcon, UndoIcon } from '../ui/icons';
import './studio.css';

export const COLORS = [
  { hex: '#E53935', name: 'red' },
  { hex: '#FB8C00', name: 'orange' },
  { hex: '#FDD835', name: 'yellow' },
  { hex: '#7CB342', name: 'light green' },
  { hex: '#2E7D32', name: 'green' },
  { hex: '#4FC3F7', name: 'sky blue' },
  { hex: '#1E5BC6', name: 'blue' },
  { hex: '#7B3FB8', name: 'purple' },
  { hex: '#F06292', name: 'pink' },
  { hex: '#8D5A3B', name: 'brown' },
  { hex: '#9E9E9E', name: 'grey' },
  { hex: '#212121', name: 'black' },
];

export const SIZES = [
  { px: 6, label: 'Thin brush' },
  { px: 14, label: 'Medium brush' },
  { px: 28, label: 'Thick brush' },
];

export interface PaintStudioProps {
  activityId: string;
  /** Unfinished work is kept under this key (e.g. the picture id). */
  workKey: string;
  /** Title for the gallery. */
  title: string;
  imageId?: string;
  /** Picture shape; undefined shows a spinner while the picture is prepared. */
  aspect?: number;
  underlay?: LayerPainter;
  overlay?: LayerPainter;
  error?: string;
  defaultTool?: Tool;
  defaultSize?: number;
  /** Shows the "pick another picture" button. */
  onPictures?: () => void;
  /** Extra buttons next to ⭐ (e.g. next letter). */
  extraActions?: ReactNode;
  /** After every stroke/fill; e.g. to check progress. */
  onStroke?: (board: DrawingBoardHandle, kind: Tool) => void;
  /** Override what ⭐ says after saving. */
  cheer?: string;
  ref?: Ref<PaintStudioHandle>;
}

export interface PaintStudioHandle {
  board: () => DrawingBoardHandle | null;
}

/**
 * The shared painting screen: tools on the left, the paper in the middle, colours and
 * ⭐ save on the right (tools on top / colours at the bottom when the tablet is upright).
 * Unfinished work is saved automatically per `workKey`.
 */
export function PaintStudio(p: PaintStudioProps) {
  const board = useRef<DrawingBoardHandle>(null);
  const [tool, setTool] = useState<Tool>(p.defaultTool ?? 'brush');
  const [color, setColor] = useState(COLORS[0].hex);
  const [size, setSize] = useState(p.defaultSize ?? SIZES[1].px);
  const [chooser, setChooser] = useState(false);
  const isCustom = !COLORS.some((c) => c.hex === color);
  const saveTimer = useRef(0);
  const settings = useSettings();
  const store = activityStore(p.activityId);
  const wipKey = `wip:${p.workKey}`;

  useImperativeHandle(p.ref, () => ({ board: () => board.current }));

  // Keep the child's work so they can carry on later, even after closing the app.
  const saveWip = () => board.current?.paintPng().then((b) => store.set(wipKey, b)).catch(() => {});
  const scheduleWip = () => {
    clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(saveWip, 1200);
  };
  // A layout effect so the final save runs while the board is still attached.
  useLayoutEffect(() => {
    const onHide = () => document.visibilityState === 'hidden' && saveWip();
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      clearTimeout(saveTimer.current);
      saveWip();
    };
  }, [wipKey]);

  const restoreWip = async () => {
    const blob = await store.get<Blob>(wipKey);
    if (blob) await board.current?.loadPaint(blob);
  };

  const pickTool = (t: Tool, s?: number) => {
    playSound('tap');
    setTool(t);
    if (s) setSize(s);
  };

  const onSave = async () => {
    const png = await board.current?.exportPng().catch(() => undefined);
    if (!png) return;
    await saveArtwork({ activityId: p.activityId, imageId: p.imageId, title: p.title, png });
    confetti();
    playSound('cheer');
    speak(p.cheer ?? 'Great job! I saved your picture.');
    void recordFinish(p.activityId, { item: p.imageId ?? p.workKey, title: p.title });
  };

  const onPrint = async () => {
    const png = await board.current?.exportPng().catch(() => undefined);
    if (!png) return;
    playSound('tap');
    await printImage(png, p.title, p.title);
  };

  if (p.error) {
    return (
      <div className="center">
        <p className="studio-error">{p.error}</p>
        {p.onPictures && (
          <IconButton label="Pick another picture" onClick={p.onPictures}>
            <PicturesIcon />
          </IconButton>
        )}
      </div>
    );
  }

  return (
    <div className="studio">
      <nav className="studio__tools" aria-label="Tools">
        {SIZES.map((s) => (
          <IconButton
            key={s.px}
            label={s.label}
            className={tool === 'brush' && size === s.px ? 'is-selected' : ''}
            onClick={() => pickTool('brush', s.px)}
          >
            <span className="studio-size" style={{ width: s.px + 4, height: s.px + 4, background: color }} />
          </IconButton>
        ))}
        <IconButton label="Fill" className={tool === 'fill' ? 'is-selected' : ''} onClick={() => pickTool('fill')}>
          <BucketIcon />
        </IconButton>
        <IconButton label="Eraser" className={tool === 'eraser' ? 'is-selected' : ''} onClick={() => pickTool('eraser')}>
          <EraserIcon />
        </IconButton>
        <IconButton
          label="Undo"
          onClick={() => {
            if (board.current?.undo()) {
              playSound('undo');
              scheduleWip();
            }
          }}
        >
          <UndoIcon />
        </IconButton>
        <IconButton
          label="Start again"
          onClick={() => {
            board.current?.clear();
            playSound('undo');
            scheduleWip();
          }}
        >
          <TrashIcon />
        </IconButton>
      </nav>

      <div className="studio__paper">
        {p.aspect ? (
          <DrawingBoard
            key={p.workKey}
            ref={board}
            aspect={p.aspect}
            underlay={p.underlay}
            overlay={p.overlay}
            tool={tool}
            color={color}
            size={size}
            onReady={restoreWip}
            onStroke={(kind) => {
              if (kind === 'fill') playSound('splash');
              scheduleWip();
              if (board.current) p.onStroke?.(board.current, kind);
            }}
          />
        ) : (
          <div className="center">
            <div className="spinner" />
          </div>
        )}
      </div>

      <aside className="studio__side">
        <div className="studio__palette" role="radiogroup" aria-label="Colours">
          {COLORS.map((c) => (
            <button
              key={c.hex}
              type="button"
              role="radio"
              aria-checked={color === c.hex}
              aria-label={c.name}
              className={`studio-swatch ${color === c.hex ? 'is-selected' : ''}`}
              style={{ background: c.hex }}
              onClick={() => {
                playSound('tap');
                setColor(c.hex);
                if (tool === 'eraser') setTool('brush');
              }}
            />
          ))}
          <button
            type="button"
            aria-label="More colours"
            className={`studio-swatch studio-swatch--more ${isCustom ? 'is-selected' : ''}`}
            onClick={() => {
              playSound('tap');
              setChooser(true);
            }}
          >
            {isCustom && <span className="studio-swatch__dot" style={{ background: color }} />}
          </button>
        </div>
        <div className="studio__actions">
          {p.extraActions}
          {settings?.kidPrint && (
            <IconButton label="Print my picture" onClick={onPrint}>
              <PrinterIcon />
            </IconButton>
          )}
          {p.onPictures && (
            <IconButton label="Pick another picture" onClick={p.onPictures}>
              <PicturesIcon />
            </IconButton>
          )}
          <IconButton label="I'm done! Save my picture" className="studio-save" onClick={onSave}>
            <StarIcon />
          </IconButton>
        </div>
      </aside>
      {chooser && (
        <ColorChooser
          value={color}
          onPick={(hex) => {
            setColor(hex);
            if (tool === 'eraser') setTool('brush');
          }}
          onClose={() => setChooser(false)}
        />
      )}
    </div>
  );
}
