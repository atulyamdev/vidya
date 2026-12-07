import type { ComponentType } from 'react';

/** What the shell hands to every activity. */
export interface ActivityProps {
  /** Return to the launcher. The shell also shows its own Home button. */
  exit: () => void;
}

/** One entry in the launcher. See docs/ADDING_AN_ACTIVITY.md. */
export interface ActivityDef {
  id: string;
  title: string;
  /** Path under public/ (e.g. 'icons/apps/dot-draw.svg') or a single emoji. */
  icon: string;
  /** Tile background colour. */
  color: string;
  ages: [min: number, max: number];
  subjects: string[];
  /** True if the activity uses pictures from the shared image library. */
  usesLibrary: boolean;
  load: () => Promise<{ default: ComponentType<ActivityProps> }>;
}
