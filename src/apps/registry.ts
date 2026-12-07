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
];

export function findActivity(id: string): ActivityDef | undefined {
  return activities.find((a) => a.id === id);
}
