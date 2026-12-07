import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { DrawingBoard, type DrawingBoardHandle, type Tool } from '../../kit/canvas/DrawingBoard';
import { dotSettings, type LibraryImage } from '../../kit/library';
import { dotOverlay, useDotPicture } from '../../kit/vision';
import { activityStore, saveArtwork } from '../../kit/storage';
import { confetti, playSound, speak } from '../../kit/feedback';
import { IconButton } from '../../kit/ui';
import { BucketIcon, EraserIcon, PicturesIcon, StarIcon, TrashIcon, UndoIcon } from '../../kit/ui/icons';

const COLORS = [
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

const SIZES = [
  { px: 6, label: 'Thin brush' },
  { px: 14, label: 'Medium brush' },
  { px: 28, label: 'Thick brush' },
];

const store = activityStore('dot-draw');

export function DrawScreen({ image, onPictures }: { image: LibraryImage; onPictures: () => void }) {
  const settings = useMemo(() => dotSettings(image), [image]);
  const { pic, error } = useDotPicture(image, settings);
  const overlay = useMemo(() => (pic ? dotOverlay(pic, settings.guide) : undefined), [pic, settings.guide]);

  const board = useRef<DrawingBoardHandle>(null);
  const [tool, setTool] = useState<Tool>('brush');
  const [color, setColor] = useState(COLORS[0].hex);
  const [size, setSize] = useState(SIZES[1].px);
  const saveTimer = useRef(0);
  const wipKey = `wip:${image.id}`;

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
  }, []);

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
    await saveArtwork({ activityId: 'dot-draw', imageId: image.id, title: image.title, png });
    confetti();
    playSound('cheer');
    speak('Great job!');
  };

  if (error) {
    return (
      <div className="center">
        <p className="dd-error">{error}</p>
        <IconButton label="Pick another picture" onClick={onPictures}>
          <PicturesIcon />
        </IconButton>
      </div>
    );
  }

  return (
    <div className="dd">
      <nav className="dd__tools" aria-label="Tools">
        {SIZES.map((s) => (
          <IconButton
            key={s.px}
            label={s.label}
            className={tool === 'brush' && size === s.px ? 'is-selected' : ''}
            onClick={() => pickTool('brush', s.px)}
          >
            <span className="dd-size" style={{ width: s.px + 4, height: s.px + 4, background: color }} />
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

      <div className="dd__paper">
        {pic && overlay ? (
          <DrawingBoard
            ref={board}
            aspect={pic.aspect}
            overlay={overlay}
            tool={tool}
            color={color}
            size={size}
            onReady={restoreWip}
            onStroke={(kind) => {
              if (kind === 'fill') playSound('splash');
              scheduleWip();
            }}
          />
        ) : (
          <div className="center">
            <div className="spinner" />
          </div>
        )}
      </div>

      <aside className="dd__side">
        <div className="dd__palette" role="radiogroup" aria-label="Colours">
          {COLORS.map((c) => (
            <button
              key={c.hex}
              type="button"
              role="radio"
              aria-checked={color === c.hex}
              aria-label={c.name}
              className={`dd-swatch ${color === c.hex ? 'is-selected' : ''}`}
              style={{ background: c.hex }}
              onClick={() => {
                playSound('tap');
                setColor(c.hex);
                if (tool === 'eraser') setTool('brush');
              }}
            />
          ))}
        </div>
        <div className="dd__actions">
          <IconButton label="Pick another picture" onClick={onPictures}>
            <PicturesIcon />
          </IconButton>
          <IconButton label="I'm done! Save my picture" className="dd-save" onClick={onSave}>
            <StarIcon />
          </IconButton>
        </div>
      </aside>
    </div>
  );
}
