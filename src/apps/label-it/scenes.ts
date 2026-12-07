/**
 * Pictures to label, drawn for this project in public/labels/.
 * Coordinates are in the picture's own (SVG viewBox) units:
 * (x, y) is the thing being named, (sx, sy) is where its empty label slot sits.
 */
export interface Target {
  label: string;
  x: number;
  y: number;
  sx: number;
  sy: number;
}

export interface Scene {
  id: string;
  title: string;
  emoji: string;
  file: string;
  w: number;
  h: number;
  intro: string;
  targets: Target[];
}

export const SCENES: Scene[] = [
  {
    id: 'face',
    title: 'My face',
    emoji: '🙂',
    file: 'face.svg',
    w: 640,
    h: 400,
    intro: 'Can you name the parts of a face?',
    targets: [
      { label: 'Hair', x: 320, y: 88, sx: 80, sy: 50 },
      { label: 'Ear', x: 196, y: 222, sx: 80, sy: 205 },
      { label: 'Neck', x: 320, y: 378, sx: 80, sy: 360 },
      { label: 'Eyebrow', x: 368, y: 160, sx: 560, sy: 70 },
      { label: 'Eye', x: 365, y: 196, sx: 560, sy: 165 },
      { label: 'Nose', x: 324, y: 238, sx: 560, sy: 260 },
      { label: 'Mouth', x: 320, y: 306, sx: 560, sy: 350 },
    ],
  },
  {
    id: 'plant',
    title: 'Parts of a plant',
    emoji: '🌻',
    file: 'plant.svg',
    w: 640,
    h: 400,
    intro: 'Can you name the parts of a plant?',
    targets: [
      { label: 'Flower', x: 320, y: 96, sx: 80, sy: 70 },
      { label: 'Stem', x: 320, y: 245, sx: 80, sy: 225 },
      { label: 'Roots', x: 300, y: 330, sx: 80, sy: 350 },
      { label: 'Leaf', x: 385, y: 196, sx: 560, sy: 150 },
      { label: 'Soil', x: 440, y: 322, sx: 560, sy: 330 },
    ],
  },
  {
    id: 'solar-system',
    title: 'Planets in order',
    emoji: '🪐',
    file: 'solar-system.svg',
    w: 800,
    h: 340,
    intro: 'Put the planets in order, starting next to the Sun!',
    targets: [
      { label: 'Sun', x: 45, y: 170, sx: 60, sy: 306 },
      { label: 'Mercury', x: 150, y: 170, sx: 120, sy: 34 },
      { label: 'Venus', x: 200, y: 170, sx: 195, sy: 306 },
      { label: 'Earth', x: 255, y: 170, sx: 265, sy: 34 },
      { label: 'Mars', x: 305, y: 170, sx: 325, sy: 306 },
      { label: 'Jupiter', x: 395, y: 170, sx: 400, sy: 34 },
      { label: 'Saturn', x: 510, y: 170, sx: 510, sy: 306 },
      { label: 'Uranus', x: 615, y: 170, sx: 615, sy: 34 },
      { label: 'Neptune', x: 705, y: 170, sx: 720, sy: 306 },
    ],
  },
  {
    id: 'microscope',
    title: 'Parts of a microscope',
    emoji: '🔬',
    file: 'microscope.svg',
    w: 640,
    h: 400,
    intro: 'Can you name the parts of a microscope?',
    targets: [
      { label: 'Eyepiece', x: 258, y: 67, sx: 85, sy: 50 },
      { label: 'Lens', x: 313, y: 204, sx: 85, sy: 165 },
      { label: 'Stage', x: 270, y: 245, sx: 85, sy: 265 },
      { label: 'Base', x: 325, y: 347, sx: 85, sy: 360 },
      { label: 'Focus knob', x: 395, y: 190, sx: 555, sy: 140 },
      { label: 'Light', x: 335, y: 282, sx: 555, sy: 290 },
    ],
  },
];
