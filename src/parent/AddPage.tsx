import { useRef, useState, type FormEvent } from 'react';
import { addImage, prepareForLibrary } from '../kit/library';
import { cleanTitle, fetchImage, searchImages, type SearchResult, type SearchSource } from '../kit/sources';
import { BigButton, Toggle } from '../kit/ui';
import { navigate } from '../shell/router';

type Tab = 'upload' | 'search' | 'link';

const SUGGESTIONS = ['planets', 'solar system', 'Africa map', 'world continents', 'microscope', 'dinosaur', 'butterfly', 'volcano'];

export function AddPage() {
  const [tab, setTab] = useState<Tab>('search');
  return (
    <div className="parent__body">
      <div className="segmented" role="tablist">
        {(
          [
            ['search', '🔎 Search the web'],
            ['upload', '📁 Upload / Drive'],
            ['link', '🔗 Paste a link'],
          ] as const
        ).map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'search' && <SearchTab />}
      {tab === 'upload' && <UploadTab />}
      {tab === 'link' && <LinkTab />}
    </div>
  );
}

function useAdder() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const run = async (work: () => Promise<string>) => {
    setBusy(true);
    setMessage(null);
    try {
      setMessage({ kind: 'ok', text: await work() });
    } catch (e) {
      setMessage({ kind: 'error', text: e instanceof Error ? e.message : String(e) });
    } finally {
      setBusy(false);
    }
  };
  return { busy, message, run };
}

function Message({ message }: { message: { kind: 'ok' | 'error'; text: string } | null }) {
  if (!message) return null;
  return (
    <div className={`notice notice--${message.kind}`} role="status">
      {message.text}
      {message.kind === 'ok' && (
        <BigButton variant="ghost" onClick={() => navigate({ name: 'parent', page: 'library' })}>
          See library →
        </BigButton>
      )}
    </div>
  );
}

/* ---------- Search ---------- */

function SearchTab() {
  const [query, setQuery] = useState('');
  const [source, setSource] = useState<SearchSource>('wikimedia');
  const [outlines, setOutlines] = useState(true);
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const { busy, message, run } = useAdder();

  const search = async (q = query) => {
    if (!q.trim()) return;
    setQuery(q);
    setSearching(true);
    setSearchError('');
    setPicked(new Set());
    try {
      const term = outlines ? `${q} ${source === 'wikimedia' ? 'outline' : 'line art'}` : q;
      setResults(await searchImages(source, term));
    } catch (e) {
      setResults(null);
      setSearchError(
        navigator.onLine
          ? `Search didn't work (${e instanceof Error ? e.message : e}). Try again or try the other source.`
          : 'You are offline. Connect to the internet to search.',
      );
    } finally {
      setSearching(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void search();
  };

  const toggle = (id: string) =>
    setPicked((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const addPicked = () =>
    run(async () => {
      const chosen = results!.filter((r) => picked.has(r.id));
      let ok = 0;
      const failed: string[] = [];
      for (const r of chosen) {
        try {
          const blob = await prepareForLibrary(await fetchImage(r.url));
          await addImage({
            title: r.title,
            tags: [query.trim().toLowerCase()],
            src: { kind: 'blob', blob },
            credit: r.credit,
            license: r.license,
            sourceUrl: r.sourceUrl,
          });
          ok++;
        } catch {
          failed.push(r.title);
        }
      }
      setPicked(new Set());
      if (!ok) throw new Error("Those pictures couldn't be downloaded. Try others.");
      return `Added ${ok} picture${ok === 1 ? '' : 's'} to the library.${failed.length ? ` (${failed.length} couldn't be downloaded.)` : ''}`;
    });

  return (
    <section className="card">
      <form className="search" onSubmit={onSubmit}>
        <input
          className="field"
          type="search"
          placeholder="What should we draw? e.g. Saturn"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          enterKeyHint="search"
        />
        <BigButton type="submit" disabled={searching || !query.trim()}>
          {searching ? 'Searching…' : 'Search'}
        </BigButton>
      </form>
      <div className="search__options">
        <label className="inline">
          Source
          <select className="field field--small" value={source} onChange={(e) => setSource(e.target.value as SearchSource)}>
            <option value="wikimedia">Wikimedia Commons</option>
            <option value="openverse">Openverse</option>
          </select>
        </label>
        <span className="inline">
          <Toggle label="Prefer outline drawings" checked={outlines} onChange={setOutlines} />
          Prefer outline drawings
        </span>
      </div>
      <div className="chips">
        {SUGGESTIONS.map((s) => (
          <button key={s} type="button" className="chip" onClick={() => void search(s)}>
            {s}
          </button>
        ))}
      </div>
      <p className="parent__small">
        Pictures come from openly licensed collections. The credit and licence are saved with each picture.
      </p>

      {searchError && <div className="notice notice--error">{searchError}</div>}

      {results && (
        <>
          {results.length === 0 ? (
            <p>No pictures found. Try a simpler word, or turn off "Prefer outline drawings".</p>
          ) : (
            <div className="lib-grid">
              {results.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className={`lib-card ${picked.has(r.id) ? 'is-picked' : ''}`}
                  aria-pressed={picked.has(r.id)}
                  onClick={() => toggle(r.id)}
                  title={[r.title, r.credit, r.license].filter(Boolean).join(' · ')}
                >
                  <img src={r.thumb} alt="" loading="lazy" />
                  <span>{r.title}</span>
                </button>
              ))}
            </div>
          )}
          <div className="sticky-actions">
            <BigButton disabled={!picked.size || busy} onClick={addPicked}>
              {busy ? 'Adding…' : `Add ${picked.size || ''} picture${picked.size === 1 ? '' : 's'}`}
            </BigButton>
          </div>
        </>
      )}
      <Message message={message} />
    </section>
  );
}

/* ---------- Upload (includes Google Drive via the ChromeOS file picker) ---------- */

function UploadTab() {
  const input = useRef<HTMLInputElement>(null);
  const { busy, message, run } = useAdder();

  const onFiles = (files: FileList | null) => {
    if (!files?.length) return;
    void run(async () => {
      let ok = 0;
      for (const f of Array.from(files)) {
        if (!f.type.startsWith('image/')) continue;
        const blob = await prepareForLibrary(f);
        await addImage({ title: cleanTitle(f.name), tags: [], src: { kind: 'blob', blob } });
        ok++;
      }
      if (input.current) input.current.value = '';
      if (!ok) throw new Error('No pictures in that selection.');
      return `Added ${ok} picture${ok === 1 ? '' : 's'} to the library.`;
    });
  };

  return (
    <section className="card">
      <p>
        Choose pictures from this Chromebook. <strong>Google Drive</strong> is in the left panel of the file picker on
        ChromeOS. You can pick several at once.
      </p>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => onFiles(e.target.files)}
      />
      <div>
        <BigButton disabled={busy} onClick={() => input.current?.click()}>
          {busy ? 'Adding…' : 'Choose pictures'}
        </BigButton>
      </div>
      <Message message={message} />
    </section>
  );
}

/* ---------- Link ---------- */

function LinkTab() {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const { busy, message, run } = useAdder();

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
      let parsed: URL;
      try {
        parsed = new URL(url.trim());
      } catch {
        throw new Error("That doesn't look like a web address.");
      }
      const blob = await prepareForLibrary(await fetchImage(parsed.href));
      const name = title.trim() || cleanTitle(decodeURIComponent(parsed.pathname.split('/').pop() || 'Picture'));
      await addImage({ title: name, tags: [], src: { kind: 'blob', blob }, sourceUrl: parsed.href });
      setUrl('');
      setTitle('');
      return `Added “${name}” to the library.`;
    });
  };

  return (
    <section className="card">
      <p>
        Right-click (or long-press) a picture on a website, choose <strong>Copy image address</strong>, and paste it
        here. Some websites don't allow this; if so, save the picture and use Upload.
      </p>
      <form className="stack" onSubmit={onSubmit}>
        <input
          className="field"
          type="url"
          placeholder="https://…/picture.png"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <input
          className="field"
          type="text"
          placeholder="Name (optional), e.g. Mars"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <div>
          <BigButton type="submit" disabled={busy || !url.trim()}>
            {busy ? 'Adding…' : 'Add picture'}
          </BigButton>
        </div>
      </form>
      <Message message={message} />
    </section>
  );
}
