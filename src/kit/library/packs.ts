import type { Pack } from './types';

/**
 * Built-in picture packs, shipped in public/packs/<pack>/ and cached for offline use.
 * All drawings are original to this project (no third-party licence).
 */
export const PACKS: Pack[] = [
  {
    id: 'space',
    title: 'Space',
    emoji: '🚀',
    items: [
      { id: 'sun', title: 'Sun', file: 'sun.svg', tags: ['space', 'star'] },
      { id: 'earth', title: 'Earth', file: 'earth.svg', tags: ['space', 'planet'] },
      { id: 'moon', title: 'Moon', file: 'moon.svg', tags: ['space', 'moon'] },
      { id: 'jupiter', title: 'Jupiter', file: 'jupiter.svg', tags: ['space', 'planet'] },
      { id: 'saturn', title: 'Saturn', file: 'saturn.svg', tags: ['space', 'planet'] },
      { id: 'rocket', title: 'Rocket', file: 'rocket.svg', tags: ['space'] },
      { id: 'telescope', title: 'Telescope', file: 'telescope.svg', tags: ['space', 'science'] },
    ],
  },
  {
    id: 'lab',
    title: 'Science lab',
    emoji: '🔬',
    items: [
      { id: 'beaker', title: 'Beaker', file: 'beaker.svg', tags: ['science', 'lab'] },
      { id: 'flask', title: 'Flask', file: 'flask.svg', tags: ['science', 'lab'] },
      { id: 'test-tube', title: 'Test tubes', file: 'test-tube.svg', tags: ['science', 'lab'] },
      { id: 'microscope', title: 'Microscope', file: 'microscope.svg', tags: ['science', 'lab'] },
      { id: 'magnifier', title: 'Magnifying glass', file: 'magnifier.svg', tags: ['science'] },
      { id: 'magnet', title: 'Magnet', file: 'magnet.svg', tags: ['science'] },
      { id: 'light-bulb', title: 'Light bulb', file: 'light-bulb.svg', tags: ['science'] },
      { id: 'atom', title: 'Atom', file: 'atom.svg', tags: ['science'] },
    ],
  },
];
