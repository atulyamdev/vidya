import { useEffect, useMemo } from 'react';
import { deleteArtwork, useArtworks, type Artwork } from '../kit/storage';
import { BigButton } from '../kit/ui';
import { downloadImage, fileNameFor, printImage } from '../kit/print';

/** Everything the child saved with ⭐, newest first. */
export function GalleryPage() {
  const artworks = useArtworks();
  if (!artworks) return <div className="center"><div className="spinner" /></div>;
  return (
    <div className="parent__body parent__body--wide">
      {artworks.length === 0 ? (
        <p className="parent__hint">Nothing saved yet. When your child taps ⭐ in a drawing activity, the picture appears here.</p>
      ) : (
        <div className="gallery">
          {artworks.map((a) => (
            <ArtCard key={a.id} art={a} />
          ))}
        </div>
      )}
    </div>
  );
}

function ArtCard({ art }: { art: Artwork }) {
  const url = useMemo(() => URL.createObjectURL(art.png), [art.png]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  const date = new Date(art.createdAt);
  return (
    <figure className="art-card">
      <img src={url} alt={art.title} />
      <figcaption>
        <strong>{art.title}</strong>
        <span>{date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
      </figcaption>
      <div className="art-card__actions">
        <BigButton variant="secondary" onClick={() => printImage(art.png, art.title, art.title)}>
          Print
        </BigButton>
        <BigButton variant="secondary" onClick={() => downloadImage(art.png, fileNameFor(art.title, date))}>
          Save
        </BigButton>
        <BigButton
          variant="ghost"
          onClick={() => confirm(`Delete this drawing of ${art.title}?`) && deleteArtwork(art.id)}
        >
          Delete
        </BigButton>
      </div>
    </figure>
  );
}
