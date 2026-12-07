/**
 * Stickers the child can collect. They are emoji, drawn by the Chromebook's own colour
 * emoji font, so they need no image files and work offline. Ids are stable (saved).
 */
export interface StickerDef {
  id: string;
  emoji: string;
  name: string;
}

export interface StickerPage {
  id: string;
  title: string;
  emoji: string;
  stickers: StickerDef[];
}

const page = (id: string, title: string, emoji: string, list: [string, string][]): StickerPage => ({
  id,
  title,
  emoji,
  stickers: list.map(([e, name]) => ({ id: `${id}:${name.toLowerCase().replace(/\s+/g, '-')}`, emoji: e, name })),
});

export const STICKER_PAGES: StickerPage[] = [
  page('space', 'Space', '🚀', [
    ['🚀', 'Rocket'], ['🌍', 'Earth'], ['🌙', 'Moon'], ['⭐', 'Star'], ['🪐', 'Ringed planet'], ['☄️', 'Comet'],
    ['🛸', 'Flying saucer'], ['🧑‍🚀', 'Astronaut'], ['🛰️', 'Satellite'], ['🌞', 'Sun'], ['🔭', 'Telescope'], ['🌌', 'Milky Way'],
  ]),
  page('animals', 'Animals', '🐶', [
    ['🐶', 'Puppy'], ['🐱', 'Kitten'], ['🐰', 'Bunny'], ['🦊', 'Fox'], ['🐼', 'Panda'], ['🦁', 'Lion'],
    ['🐸', 'Frog'], ['🐵', 'Monkey'], ['🐧', 'Penguin'], ['🦉', 'Owl'], ['🐘', 'Elephant'], ['🦒', 'Giraffe'],
  ]),
  page('ocean', 'Ocean', '🐠', [
    ['🐠', 'Fish'], ['🐙', 'Octopus'], ['🐳', 'Whale'], ['🐬', 'Dolphin'], ['🦀', 'Crab'], ['🐚', 'Shell'],
    ['🐢', 'Turtle'], ['🦈', 'Shark'], ['🦭', 'Seal'], ['🐡', 'Pufferfish'], ['🦑', 'Squid'], ['⛵', 'Sailboat'],
  ]),
  page('food', 'Yummy', '🍓', [
    ['🍎', 'Apple'], ['🍌', 'Banana'], ['🍓', 'Strawberry'], ['🍉', 'Watermelon'], ['🍕', 'Pizza'], ['🧁', 'Cupcake'],
    ['🍦', 'Ice cream'], ['🍪', 'Cookie'], ['🥕', 'Carrot'], ['🍇', 'Grapes'], ['🥭', 'Mango'], ['🍩', 'Doughnut'],
  ]),
  page('go', 'Things that go', '🚗', [
    ['🚗', 'Car'], ['🚌', 'Bus'], ['🚒', 'Fire engine'], ['🚜', 'Tractor'], ['🚂', 'Train'], ['✈️', 'Aeroplane'],
    ['🚁', 'Helicopter'], ['🚲', 'Bicycle'], ['🛵', 'Scooter'], ['🚀', 'Space rocket'], ['🚑', 'Ambulance'], ['🏎️', 'Racing car'],
  ]),
  page('magic', 'Magic', '🌈', [
    ['🌈', 'Rainbow'], ['🦄', 'Unicorn'], ['🐉', 'Dragon'], ['👑', 'Crown'], ['💎', 'Gem'], ['🎈', 'Balloon'],
    ['🎁', 'Present'], ['🏆', 'Trophy'], ['🧸', 'Teddy'], ['🌻', 'Sunflower'], ['🍄', 'Mushroom'], ['🎉', 'Party'],
  ]),
];

export const ALL_STICKERS: StickerDef[] = STICKER_PAGES.flatMap((p) => p.stickers);
const byId = new Map(ALL_STICKERS.map((s) => [s.id, s]));
export const stickerById = (id: string) => byId.get(id);
