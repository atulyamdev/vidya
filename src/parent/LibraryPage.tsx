import { imageUrl, useLibrary } from '../kit/library';
import { BigButton } from '../kit/ui';
import { navigate } from '../shell/router';

export function LibraryPage() {
  const groups = useLibrary();
  const hasMine = groups?.some((g) => g.id === 'mine');

  return (
    <div className="parent__body parent__body--wide">
      <section className="card">
        <div className="row">
          <div className="row__text">
            <strong>Add your own pictures</strong>
            <span>
              Planets, continents, animals, lab equipment… Outline drawings and clip art make the best dots. Tap any
              picture to adjust its dots.
            </span>
          </div>
          <BigButton onClick={() => navigate({ name: 'parent', page: 'add' })}>+ Add</BigButton>
        </div>
      </section>

      {!hasMine && groups && (
        <p className="parent__hint">You haven't added any pictures yet; the built-in ones are below.</p>
      )}

      {groups?.map((g) => (
        <section key={g.id} className="lib-group">
          <h2>
            <span aria-hidden>{g.emoji}</span> {g.title} <span className="lib-group__count">{g.images.length}</span>
          </h2>
          <div className="lib-grid">
            {g.images.map((img) => (
              <button
                key={img.id}
                type="button"
                className="lib-card"
                onClick={() => navigate({ name: 'parent', page: 'image', arg: img.id })}
              >
                <img src={imageUrl(img)} alt="" />
                <span>{img.title}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
