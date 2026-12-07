import { useEffect, useRef, useState } from 'react';
import { DEFAULT_DOTS, dotSettings, getImage, imageUrl, removeImage, updateImage, type DotSettings, type LibraryImage } from '../kit/library';
import { dotLayer, useDotPicture, type DotPicture } from '../kit/vision';
import { downloadImage, fileNameFor, printImage } from '../kit/print';
import { BigButton, Toggle } from '../kit/ui';
import { navigate } from '../shell/router';

/** One picture: name it, preview its dots, and tune how they're made. */
export function ImagePage({ id }: { id: string }) {
  const [img, setImg] = useState<LibraryImage | null | undefined>();
  const [s, setS] = useState<DotSettings>(DEFAULT_DOTS);
  const [title, setTitle] = useState('');
  const [saved, setSaved] = useState(false);
  const { pic, error } = useDotPicture(img ?? undefined, s);

  useEffect(() => {
    getImage(id).then((i) => {
      setImg(i ?? null);
      if (i) {
        setS(dotSettings(i));
        setTitle(i.title);
      }
    });
  }, [id]);

  if (img === undefined) return <div className="center"><div className="spinner" /></div>;
  if (img === null) return <div className="parent__body"><p>That picture isn't in the library any more.</p></div>;

  const own = !img.packId;
  const change = (patch: Partial<DotSettings>) => {
    setS((cur) => ({ ...cur, ...patch }));
    setSaved(false);
  };
  const save = async () => {
    await updateImage(img.id, { dots: s, ...(own && title.trim() ? { title: title.trim() } : {}) });
    setSaved(true);
  };
  const remove = async () => {
    if (!confirm(own ? `Delete “${img.title}” from the library?` : `Reset “${img.title}” to its original dots?`)) return;
    await removeImage(img.id);
    if (own) navigate({ name: 'parent', page: 'library' });
    else {
      setS(DEFAULT_DOTS);
      setSaved(false);
    }
  };

  return (
    <div className="parent__body parent__body--wide img-page">
      <section className="card img-page__preview">
        {error ? <p>{error}</p> : <DotPreview pic={pic} guide={s.guide} />}
        <div className="img-page__meta">
          <img src={imageUrl(img)} alt="Original" />
          <span>
            {pic ? `${pic.dots.length / 2} dots · read as a ${pic.mode === 'lines' ? 'drawing' : 'photo'}` : 'Making dots…'}
          </span>
        </div>
      </section>

      <section className="card img-page__controls">
        {own ? (
          <label className="stack">
            <strong>Name</strong>
            <input
              className="field"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setSaved(false);
              }}
            />
            <span className="parent__small">Read aloud when your child picks it.</span>
          </label>
        ) : (
          <h2>{img.title}</h2>
        )}

        <div className="stack">
          <strong>Picture type</strong>
          <div className="segmented segmented--small">
            {(
              [
                ['auto', 'Auto'],
                ['lines', 'Drawing'],
                ['edges', 'Photo'],
              ] as const
            ).map(([m, label]) => (
              <button key={m} type="button" aria-selected={s.mode === m} onClick={() => change({ mode: m })}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <Slider
          label="Detail"
          left="Main outline"
          right="More detail"
          min={0}
          max={100}
          value={s.detail}
          onChange={(v) => change({ detail: v })}
        />
        <Slider
          label="Dots"
          left="More dots"
          right="Fewer dots"
          min={8}
          max={40}
          value={s.spacing}
          onChange={(v) => change({ spacing: v })}
        />

        <div className="row">
          <div className="row__text">
            <strong>Faint outline under the dots</strong>
            <span>Easier for little ones; the fill bucket also stays inside it.</span>
          </div>
          <Toggle label="Faint outline" checked={s.guide} onChange={(v) => change({ guide: v })} />
        </div>

        {(img.credit || img.license || img.sourceUrl) && (
          <p className="parent__small">
            {[img.credit && `By ${img.credit}`, img.license].filter(Boolean).join(' · ')}{' '}
            {img.sourceUrl && (
              <a href={img.sourceUrl} target="_blank" rel="noreferrer">
                Source
              </a>
            )}
          </p>
        )}

        <div className="img-page__actions">
          <BigButton variant="secondary" disabled={!pic} onClick={async () => pic && printImage(await dotSheet(pic, s.guide), img.title, img.title)}>
            Print dot sheet
          </BigButton>
          <BigButton variant="secondary" disabled={!pic} onClick={async () => pic && downloadImage(await dotSheet(pic, s.guide), fileNameFor(`${img.title}-dots`))}>
            Save dot sheet
          </BigButton>
        </div>
        <div className="img-page__actions">
          <BigButton onClick={save}>{saved ? 'Saved ✓' : 'Save'}</BigButton>
          <BigButton variant="ghost" onClick={remove}>
            {own ? 'Delete picture' : 'Reset dots'}
          </BigButton>
        </div>
      </section>
    </div>
  );
}

function Slider(props: {
  label: string;
  left: string;
  right: string;
  min: number;
  max: number;
  value: number;
  onChange: (v: number) => void;
}) {
  // Update the preview when the finger lifts, not on every pixel of the drag.
  const [v, setV] = useState(props.value);
  useEffect(() => setV(props.value), [props.value]);
  return (
    <label className="stack">
      <strong>{props.label}</strong>
      <input
        className="slider"
        type="range"
        min={props.min}
        max={props.max}
        value={v}
        onChange={(e) => setV(Number(e.target.value))}
        onPointerUp={() => props.onChange(v)}
        onKeyUp={() => props.onChange(v)}
        onBlur={() => v !== props.value && props.onChange(v)}
      />
      <span className="slider__ends">
        <span>{props.left}</span>
        <span>{props.right}</span>
      </span>
    </label>
  );
}

function DotPreview({ pic, guide }: { pic?: DotPicture; guide: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c || !pic) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = c.parentElement!.clientWidth;
    const cssH = Math.min(cssW / pic.aspect, 520);
    const w = Math.min(cssW, cssH * pic.aspect);
    c.style.width = `${w}px`;
    c.style.height = `${w / pic.aspect}px`;
    c.width = Math.round(w * dpr);
    c.height = Math.round((w / pic.aspect) * dpr);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, c.width, c.height);
    dotLayer(pic, guide, { dotColor: '#8F88A6' }).draw(ctx, c.width, c.height, dpr);
  }, [pic, guide]);
  return (
    <div className="dot-preview">
      {pic ? <canvas ref={ref} /> : <div className="spinner" />}
    </div>
  );
}

/** A large printable page of the dots (darker than on screen, so they show on paper). */
async function dotSheet(pic: DotPicture, guide: boolean): Promise<Blob> {
  const long = 2400;
  const w = pic.aspect >= 1 ? long : Math.round(long * pic.aspect);
  const h = pic.aspect >= 1 ? Math.round(long / pic.aspect) : long;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  dotLayer(pic, guide, { dotColor: '#6E6785', dotSize: 0.0055, guideColor: 'rgba(43, 35, 64, 0.18)' }).draw(ctx, w, h, 3);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Could not make the sheet'))), 'image/png'));
}
