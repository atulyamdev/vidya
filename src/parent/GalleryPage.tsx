import { useEffect, useMemo } from 'react';
import { deleteArtwork, useArtworks, type Artwork } from '../kit/storage';
import { BigButton } from '../kit/ui';

/** Everything the child saved with ⭐, newest first. */
export function GalleryPage() {
  const artworks = useArtworks();
  if (!artworks) return <div className="center"><div className="spinner" /></div>;
  return (
    <div className="parent__body parent__body--wide">
      {artworks.length === 0 ? (
        <p className="parent__hint">Nothing saved yet. When your child taps ⭐ in Dot &amp; Draw, the picture appears here.</p>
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
  const fileName = `${art.title.replace(/[^\w-]+/g, '-')}-${date.toISOString().slice(0, 10)}.png`;
  return (
    <figure className="art-card">
      <img src={url} alt={art.title} />
      <figcaption>
        <strong>{art.title}</strong>
        <span>{date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
      </figcaption>
      <div className="art-card__actions">
        <a className="kit-btn kit-btn--secondary art-card__dl" href={url} download={fileName}>
          Download
        </a>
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
