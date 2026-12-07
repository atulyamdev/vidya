import { useEffect, useState } from 'react';

/**
 * Tiny hash router. Hash URLs (#/app/dot-draw) work on GitHub Pages and offline
 * without any server-side rewrites.
 */
export type Route =
  | { name: 'home' }
  | { name: 'activity'; id: string }
  | { name: 'parent'; page?: ParentPage; arg?: string };

export type ParentPage = 'home' | 'library' | 'add' | 'image' | 'gallery' | 'progress' | 'backup';
const PARENT_PAGES: ParentPage[] = ['home', 'library', 'add', 'image', 'gallery', 'progress', 'backup'];

export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts[0] === 'app' && parts[1]) return { name: 'activity', id: decodeURIComponent(parts[1]) };
  if (parts[0] === 'parent') {
    const page = PARENT_PAGES.find((p) => p === parts[1]) ?? 'home';
    return { name: 'parent', page, arg: parts[2] ? decodeURIComponent(parts[2]) : undefined };
  }
  return { name: 'home' };
}

export function hrefFor(route: Route): string {
  switch (route.name) {
    case 'activity':
      return `#/app/${encodeURIComponent(route.id)}`;
    case 'parent': {
      const page = route.page && route.page !== 'home' ? `/${route.page}` : '';
      const arg = route.arg ? `/${encodeURIComponent(route.arg)}` : '';
      return `#/parent${page}${arg}`;
    }
    default:
      return '#/';
  }
}

export function navigate(route: Route) {
  window.location.hash = hrefFor(route);
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
