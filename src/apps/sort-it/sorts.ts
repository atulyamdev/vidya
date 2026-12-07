/**
 * Sorting games built from the built-in packs. Items are `pack:item` ids.
 * Each bin needs an emoji (for children who can't read yet) and a short spoken label.
 */
export interface SortBin {
  label: string;
  emoji: string;
  items: string[];
}

export interface SortDef {
  id: string;
  title: string;
  emoji: string;
  /** Said when the game starts, e.g. "Is it a planet?" */
  question: string;
  bins: SortBin[];
}

export const SORTS: SortDef[] = [
  {
    id: 'planets',
    title: 'Planet or not?',
    emoji: '🪐',
    question: 'Is it a planet?',
    bins: [
      {
        label: 'Planet',
        emoji: '🪐',
        items: ['space:mercury', 'space:venus', 'space:earth', 'space:mars', 'space:jupiter', 'space:saturn', 'space:uranus', 'space:neptune'],
      },
      {
        label: 'Not a planet',
        emoji: '✨',
        items: ['space:sun', 'space:moon', 'space:comet', 'space:rocket', 'space:satellite', 'space:astronaut', 'space:space-station', 'space:telescope'],
      },
    ],
  },
  {
    id: 'living',
    title: 'Living or not living?',
    emoji: '🌱',
    question: 'Is it alive?',
    bins: [
      {
        label: 'Living',
        emoji: '🌱',
        items: ['nature:tree', 'nature:flower', 'animals:cat', 'animals:dog', 'animals:fish', 'animals:bird', 'animals:butterfly', 'animals:snail', 'animals:elephant', 'animals:rabbit'],
      },
      {
        label: 'Not living',
        emoji: '🪨',
        items: ['home:chair', 'home:cup', 'home:ball', 'home:clock', 'tech:robot', 'vehicles:car', 'home:key', 'home:book', 'nature:mountain', 'home:shoe'],
      },
    ],
  },
  {
    id: 'sky-ground',
    title: 'Sky or ground?',
    emoji: '☁️',
    question: 'Does it go in the sky, or on the ground?',
    bins: [
      {
        label: 'In the sky',
        emoji: '☁️',
        items: ['vehicles:airplane', 'vehicles:helicopter', 'space:rocket', 'animals:bird', 'animals:owl', 'animals:butterfly', 'nature:cloud'],
      },
      {
        label: 'On the ground',
        emoji: '🛣️',
        items: ['vehicles:car', 'vehicles:bus', 'vehicles:train', 'vehicles:tractor', 'vehicles:bicycle', 'animals:elephant', 'animals:snail', 'animals:dog'],
      },
    ],
  },
  {
    id: 'food',
    title: 'Healthy or treat?',
    emoji: '🍎',
    question: 'Healthy food, or a treat?',
    bins: [
      { label: 'Healthy', emoji: '🥕', items: ['food:apple', 'food:banana', 'food:strawberry', 'food:watermelon', 'food:carrot'] },
      { label: 'Treat', emoji: '🧁', items: ['food:pizza', 'food:cupcake', 'food:ice-cream'] },
    ],
  },
  {
    id: 'body-gadget',
    title: 'Body or gadget?',
    emoji: '❤️',
    question: 'Is it part of your body, or a gadget?',
    bins: [
      { label: 'My body', emoji: '❤️', items: ['body:eye', 'body:ear', 'body:nose', 'body:hand', 'body:heart', 'body:lungs', 'body:brain', 'body:tooth'] },
      { label: 'Gadget', emoji: '💻', items: ['tech:monitor', 'tech:laptop', 'tech:mouse', 'tech:mobile', 'tech:headphones', 'tech:camera', 'tech:tv', 'tech:keyboard'] },
    ],
  },
  {
    id: 'three-ways',
    title: 'Space, animal or vehicle?',
    emoji: '🚀',
    question: 'Space, animal, or vehicle?',
    bins: [
      { label: 'Space', emoji: '🚀', items: ['space:sun', 'space:moon', 'space:saturn', 'space:earth', 'space:astronaut', 'space:comet'] },
      { label: 'Animal', emoji: '🐾', items: ['animals:cat', 'animals:dog', 'animals:turtle', 'animals:owl', 'animals:elephant', 'animals:fish'] },
      { label: 'Vehicle', emoji: '🚗', items: ['vehicles:car', 'vehicles:bus', 'vehicles:boat', 'vehicles:train', 'vehicles:fire-truck', 'vehicles:motorbike'] },
    ],
  },
  {
    id: 'eaters',
    title: 'Meat eater or plant eater?',
    emoji: '🦈',
    question: 'Does it eat meat, or plants?',
    bins: [
      { label: 'Meat eater', emoji: '🍖', items: ['animals:cat', 'animals:owl', 'sea:shark', 'sea:dolphin', 'sea:octopus', 'sea:seal', 'sea:starfish'] },
      { label: 'Plant eater', emoji: '🌿', items: ['animals:rabbit', 'animals:elephant', 'animals:snail', 'animals:butterfly', 'sea:manatee'] },
    ],
  },
  {
    id: 'sea-land',
    title: 'Sea or land?',
    emoji: '🐠',
    question: 'Does it live in the sea, or on land?',
    bins: [
      { label: 'Sea', emoji: '🌊', items: ['sea:whale', 'sea:dolphin', 'sea:shark', 'sea:octopus', 'sea:jellyfish', 'sea:seahorse', 'sea:clownfish', 'sea:starfish'] },
      { label: 'Land', emoji: '🌳', items: ['animals:cat', 'animals:dog', 'animals:rabbit', 'animals:elephant', 'animals:snail', 'animals:owl'] },
    ],
  },
  {
    id: 'fruit-veg',
    title: 'Fruit or vegetable?',
    emoji: '🥦',
    question: 'Is it a fruit, or a vegetable?',
    bins: [
      { label: 'Fruit', emoji: '🍓', items: ['food:apple', 'food:banana', 'food:strawberry', 'food:watermelon'] },
      { label: 'Vegetable', emoji: '🥦', items: ['veg:broccoli', 'food:carrot', 'veg:potato', 'veg:peas', 'veg:onion', 'veg:cabbage'] },
    ],
  },
];
