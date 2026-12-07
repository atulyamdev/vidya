import { imageUrl, useLibrary, type LibraryGroup, type LibraryImage } from '.';
import { playSound, speak } from '../feedback';
import './picker.css';

/**
 * Big tiles, one per picture group ("Space", "Animals", the parent's own pictures…),
 * for games that play with a whole set of pictures at once.
 * Groups with fewer than `minImages` pictures are hidden.
 */
export function TopicPicker({
  title,
  emoji,
  onPick,
  minImages = 4,
  extra,
  filter,
}: {
  title: string;
  emoji: string;
  onPick: (group: LibraryGroup) => void;
  minImages?: number;
  /** Extra tiles (e.g. "Everything") shown after the groups. */
  extra?: LibraryGroup[];
  /** Only use pictures that pass this test (e.g. ones with facts). */
  filter?: (img: LibraryImage) => boolean;
}) {
  const library = useLibrary();
  const groups = library
    ? [...library, ...(extra ?? [])]
        .map((g) => (filter ? { ...g, images: g.images.filter(filter) } : g))
        .filter((g) => g.images.length >= minImages)
    : undefined;

  return (
    <div className="picker">
      <header className="picker__head">
        <h1>
          <span aria-hidden>{emoji}</span> {title}
        </h1>
      </header>
      <div className="scroll">
        {!groups ? (
          <div className="center">
            <div className="spinner" />
          </div>
        ) : (
          <div className="topic__grid">
            {groups.map((g) => (
              <button
                key={g.id}
                type="button"
                className="topic-card"
                onClick={() => {
                  playSound('pop');
                  speak(g.title);
                  onPick(g);
                }}
              >
                <span className="topic-card__thumbs" aria-hidden>
                  {g.images.slice(0, 4).map((img) => (
                    <img key={img.id} src={imageUrl(img)} alt="" draggable={false} />
                  ))}
                </span>
                <span className="topic-card__title">
                  <span aria-hidden>{g.emoji}</span> {g.title}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/** Every built-in and parent picture in one group. */
export function everythingGroup(groups: LibraryGroup[] | undefined): LibraryGroup[] {
  if (!groups?.length) return [];
  return [{ id: 'everything', title: 'Everything', emoji: '🌈', images: groups.flatMap((g) => g.images) }];
}
