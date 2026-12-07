/**
 * Where parents get pictures from. Parent zone only: kid mode never touches the network.
 * Both search services are free, need no key, and return openly licensed pictures.
 */

export interface SearchResult {
  id: string;
  title: string;
  /** Small preview for the results grid. */
  thumb: string;
  /** The (reasonably sized) picture to download into the library. */
  url: string;
  credit?: string;
  license?: string;
  sourceUrl?: string;
}

export type SearchSource = 'wikimedia' | 'openverse';

export async function searchImages(source: SearchSource, query: string): Promise<SearchResult[]> {
  return source === 'wikimedia' ? searchWikimedia(query) : searchOpenverse(query);
}

const stripHtml = (s?: string) => s?.replace(/<[^>]*>/g, '').trim() || undefined;

async function searchWikimedia(query: string): Promise<SearchResult[]> {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    generator: 'search',
    gsrnamespace: '6', // File: pages
    gsrsearch: `${query} filetype:bitmap|drawing`,
    gsrlimit: '30',
    prop: 'imageinfo',
    iiprop: 'url|extmetadata|mime',
    iiurlwidth: '900',
  });
  const res = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`);
  if (!res.ok) throw new Error(`Wikimedia search failed (${res.status})`);
  const json = await res.json();
  const pages: any[] = Object.values(json?.query?.pages ?? {});
  return pages
    .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
    .filter((p) => p.imageinfo?.[0]?.thumburl)
    .map((p) => {
      const info = p.imageinfo[0];
      const meta = info.extmetadata ?? {};
      return {
        id: `wm:${p.pageid}`,
        title: cleanTitle(String(p.title).replace(/^File:/, '')),
        thumb: info.thumburl,
        url: info.thumburl,
        credit: stripHtml(meta.Artist?.value),
        license: stripHtml(meta.LicenseShortName?.value),
        sourceUrl: info.descriptionurl,
      };
    });
}

async function searchOpenverse(query: string): Promise<SearchResult[]> {
  const params = new URLSearchParams({ q: query, page_size: '30', mature: 'false' });
  const res = await fetch(`https://api.openverse.org/v1/images/?${params}`);
  if (!res.ok) throw new Error(`Openverse search failed (${res.status})`);
  const json = await res.json();
  return (json.results ?? []).map((r: any) => ({
    id: `ov:${r.id}`,
    title: cleanTitle(r.title || query),
    thumb: r.thumbnail,
    // Openverse's own thumbnail endpoint allows downloads from any site; originals often don't.
    url: r.thumbnail,
    credit: r.creator || undefined,
    license: r.license ? `${String(r.license).toUpperCase()} ${r.license_version ?? ''}`.trim() : undefined,
    sourceUrl: r.foreign_landing_url,
  }));
}

/** "Saturn_planet-outline (1).svg" → "Saturn planet outline" */
export function cleanTitle(raw: string): string {
  const t = raw
    .replace(/\.(png|jpe?g|gif|svg|webp|tiff?)$/i, '')
    .replace(/[_\-]+/g, ' ')
    .replace(/\(\d+\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return t.length > 40 ? `${t.slice(0, 38).trim()}…` : t || 'Picture';
}

/** Download a picture. Fails when the site doesn't allow downloads from other sites (CORS). */
export async function fetchImage(url: string): Promise<Blob> {
  let res: Response;
  try {
    res = await fetch(url, { mode: 'cors' });
  } catch {
    throw new Error(
      "That website doesn't let other apps download its pictures. Save the picture to your Chromebook and use Upload instead.",
    );
  }
  if (!res.ok) throw new Error(`Download failed (${res.status}).`);
  const blob = await res.blob();
  if (!blob.type.startsWith('image/')) throw new Error("That link isn't a picture. Copy the picture's own address.");
  return blob;
}
