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
];

export function findActivity(id: string): ActivityDef | undefined {
  return activities.find((a) => a.id === id);
}
