import type { ActivityDef } from './types';

/**
 * Every activity in Vidya, in launcher order.
 * Add one entry per activity; `load` keeps each activity in its own lazily loaded chunk.
 */
export const activities: ActivityDef[] = [];

export function findActivity(id: string): ActivityDef | undefined {
  return activities.find((a) => a.id === id);
}
