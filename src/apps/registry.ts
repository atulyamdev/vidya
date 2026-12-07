import type { ActivityDef } from './types';

/**
 * Every activity in Vidya, in launcher order.
 * Add one entry per activity; `load` keeps each activity in its own lazily loaded chunk.
 */
export const activities: ActivityDef[] = [
  {
    id: 'dot-draw',
    title: 'Dot & Draw',
    icon: 'icons/apps/dot-draw.svg',
    color: '#FF8A3D',
    ages: [3, 8],
    subjects: ['art', 'science', 'space'],
    usesLibrary: true,
    load: () => import('./dot-draw'),
  },
  {
    id: 'coloring',
    title: 'Colouring Book',
    icon: 'icons/apps/coloring.svg',
    color: '#E64980',
    ages: [3, 8],
    subjects: ['art'],
    usesLibrary: true,
    load: () => import('./coloring'),
  },
  {
    id: 'trace',
    title: 'Trace Letters',
    icon: 'icons/apps/trace.svg',
    color: '#4C9AFF',
    ages: [3, 6],
    subjects: ['letters', 'numbers'],
    usesLibrary: false,
    load: () => import('./trace'),
  },
  {
    id: 'jigsaw',
    title: 'Jigsaw',
    icon: 'icons/apps/jigsaw.svg',
    color: '#7B61FF',
    ages: [3, 8],
    subjects: ['puzzles'],
    usesLibrary: true,
    load: () => import('./jigsaw'),
  },
  {
    id: 'memory',
    title: 'Memory Match',
    icon: 'icons/apps/memory.svg',
    color: '#20C997',
    ages: [3, 8],
    subjects: ['memory', 'vocabulary'],
    usesLibrary: true,
    load: () => import('./memory'),
  },
  {
    id: 'flashcards',
    title: 'Flashcards',
    icon: 'icons/apps/flashcards.svg',
    color: '#F59F00',
    ages: [2, 7],
    subjects: ['vocabulary', 'science', 'space'],
    usesLibrary: true,
    load: () => import('./flashcards'),
  },
  {
    id: 'sort-it',
    title: 'Sort It',
    icon: 'icons/apps/sort-it.svg',
    color: '#15AABF',
    ages: [3, 8],
    subjects: ['science', 'thinking'],
    usesLibrary: true,
    load: () => import('./sort-it'),
  },
  {
    id: 'label-it',
    title: 'Label It',
    icon: 'icons/apps/label-it.svg',
    color: '#FA5252',
    ages: [4, 8],
    subjects: ['science', 'reading', 'space'],
    usesLibrary: false,
    load: () => import('./label-it'),
  },
  {
    id: 'stickers',
    title: 'My Stickers',
    icon: 'icons/apps/stickers.svg',
    color: '#E8590C',
    ages: [2, 8],
    subjects: ['rewards'],
    usesLibrary: false,
    load: () => import('./stickers'),
  },
];

export function findActivity(id: string): ActivityDef | undefined {
  return activities.find((a) => a.id === id);
}
