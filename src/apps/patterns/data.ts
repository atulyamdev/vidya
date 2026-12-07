/** A thing with a picture and the word that is spoken for it. */
export type Thing = [emoji: string, name: string];

/** Sets of things that make good patterns: each set reads clearly side by side. */
export const THEMES: Thing[][] = [
  [['🔴', 'red'], ['🔵', 'blue'], ['🟡', 'yellow'], ['🟢', 'green']],
  [['🍎', 'apple'], ['🍌', 'banana'], ['🍇', 'grapes'], ['🍓', 'strawberry']],
  [['🐱', 'cat'], ['🐶', 'dog'], ['🐰', 'rabbit'], ['🐸', 'frog']],
  [['⭐', 'star'], ['🌙', 'moon'], ['☀️', 'sun'], ['☁️', 'cloud']],
  [['🟥', 'red square'], ['🔺', 'triangle'], ['🟦', 'blue square'], ['🔶', 'diamond']],
  [['🚗', 'car'], ['🚌', 'bus'], ['🚲', 'bike'], ['✈️', 'plane']],
  [['🐟', 'fish'], ['🐙', 'octopus'], ['🦀', 'crab'], ['🐢', 'turtle']],
];

/** Pattern units: letters stand for the things in a theme. */
export const UNITS: Record<1 | 2, string[]> = {
  1: ['AB', 'AAB', 'ABB'],
  2: ['ABC', 'AABB', 'ABAC', 'AABC'],
};

/** Things that happen in order. The first is what happens first. */
export interface Sequence {
  id: string;
  title: string;
  steps: Thing[];
}

export const SEQUENCES: Sequence[] = [
  { id: 'chick', title: 'Egg to hen', steps: [['🥚', 'an egg'], ['🐣', 'it hatches'], ['🐥', 'a chick'], ['🐔', 'a hen']] },
  { id: 'plant', title: 'A plant grows', steps: [['🌰', 'a seed'], ['🌱', 'a little shoot'], ['🪴', 'a plant'], ['🌻', 'a flower']] },
  { id: 'day', title: 'Morning to night', steps: [['🌅', 'morning'], ['☀️', 'midday'], ['🌇', 'evening'], ['🌙', 'night']] },
  { id: 'grow-up', title: 'Growing up', steps: [['👶', 'a baby'], ['🧒', 'a child'], ['🧑', 'a grown-up'], ['🧓', 'a grandparent']] },
  { id: 'snowman', title: 'Snowman', steps: [['❄️', 'snow falls'], ['⛄', 'build a snowman'], ['☀️', 'the sun comes out'], ['💧', 'it melts']] },
  { id: 'count', title: 'Counting', steps: [['1️⃣', 'one'], ['2️⃣', 'two'], ['3️⃣', 'three'], ['4️⃣', 'four'], ['5️⃣', 'five']] },
  { id: 'size', title: 'Small to big', steps: [['🐜', 'an ant'], ['🐭', 'a mouse'], ['🐕', 'a dog'], ['🐘', 'an elephant']] },
  { id: 'moon', title: 'The Moon changes', steps: [['🌑', 'new moon'], ['🌒', 'a thin crescent'], ['🌓', 'half moon'], ['🌕', 'full moon']] },
  { id: 'cake', title: 'Baking a cake', steps: [['🥚', 'crack the eggs'], ['🥣', 'mix it up'], ['🔥', 'bake it'], ['🎂', 'eat the cake']] },
];
