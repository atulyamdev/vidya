import { useEffect, useState } from 'react';

/**
 * Tiny hash router. Hash URLs (#/app/dot-draw) work on GitHub Pages and offline
 * without any server-side rewrites.
 */
export type Route =
  | { name: 'home' }
  | { name: 'activity'; id: string }
  | { name: 'parent' };

export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts[0] === 'app' && parts[1]) return { name: 'activity', id: decodeURIComponent(parts[1]) };
  if (parts[0] === 'parent') return { name: 'parent' };
  return { name: 'home' };
}

export function hrefFor(route: Route): string {
  switch (route.name) {
    case 'activity':
      return `#/app/${encodeURIComponent(route.id)}`;
    case 'parent':
      return '#/parent';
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
