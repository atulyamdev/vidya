import { imageUrl, useLibrary, type LibraryGroup, type LibraryImage } from '.';
import { playSound, speak } from '../feedback';
import './picker.css';

/**
 * Big picture cards grouped by pack. Picking one plays a pop and says its name.
 * `extraGroups` go first (e.g. the child's own drawings for the jigsaw).
 */
export function PicturePicker({
  title,
  emoji,
  onPick,
  extraGroups = [],
  filter,
}: {
  title: string;
  emoji: string;
  onPick: (img: LibraryImage) => void;
  extraGroups?: LibraryGroup[];
  filter?: (img: LibraryImage) => boolean;
}) {
  const library = useLibrary();
  const groups = library
    ? [...extraGroups, ...library]
        .map((g) => ({ ...g, images: filter ? g.images.filter(filter) : g.images }))
        .filter((g) => g.images.length)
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
          groups.map((g) => (
            <section key={g.id} className="picker__group">
              <h2>
                <span aria-hidden>{g.emoji}</span> {g.title}
              </h2>
              <div className="picker__grid">
                {g.images.map((img) => (
                  <button
                    key={img.id}
                    type="button"
                    className="picker-card"
                    onClick={() => {
                      playSound('pop');
                      speak(img.title);
                      onPick(img);
                    }}
                  >
                    <img src={imageUrl(img)} alt="" draggable={false} />
                    <span>{img.title}</span>
                  </button>
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
