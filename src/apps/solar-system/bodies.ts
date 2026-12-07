/** The Sun and planets, with child-sized facts. Sizes are relative to Earth's width. */
export interface Body {
  id: string;
  name: string;
  /** Picture in the Space pack. */
  file: string;
  color: string;
  /** Extra CSS background for the orbiting ball (bands, glow…). */
  look?: string;
  ring?: boolean;
  /** Width compared with Earth (Earth = 1). */
  size: number;
  /** Seconds for one trip round the Sun in the animation (not to scale). */
  period: number;
  /** Planet number from the Sun (0 for the Sun). */
  order: number;
  moons: number | 'lots';
  facts: string[];
}

export const BODIES: Body[] = [
  {
    id: 'sun', name: 'The Sun', file: 'sun.svg', color: '#FFC83D', size: 109, period: 0, order: 0, moons: 0,
    look: 'radial-gradient(circle at 40% 40%, #FFF3B0, #FFC83D 55%, #FF9F1C)',
    facts: ['The Sun is a star, the closest one to us.', 'It gives us light and keeps us warm.', 'It is so big that a million Earths could fit inside it!'],
  },
  {
    id: 'mercury', name: 'Mercury', file: 'mercury.svg', color: '#A9A39A', size: 0.38, period: 7, order: 1, moons: 0,
    facts: ['Mercury is the closest planet to the Sun.', 'It is the smallest planet.', 'It zooms round the Sun in just 88 days.'],
  },
  {
    id: 'venus', name: 'Venus', file: 'venus.svg', color: '#E8C27A', size: 0.95, period: 11, order: 2, moons: 0,
    facts: ['Venus is the hottest planet.', 'It is covered in thick, cloudy air.', 'It spins backwards, so the Sun rises in the west!'],
  },
  {
    id: 'earth', name: 'Earth', file: 'earth.svg', color: '#4C9AFF', size: 1, period: 15, order: 3, moons: 1,
    look: 'radial-gradient(circle at 35% 35%, #8BD17C 0 18%, transparent 19%), radial-gradient(circle at 65% 62%, #8BD17C 0 14%, transparent 15%), #4C9AFF',
    facts: ['Earth is our home!', 'It is the only planet we know that has life.', 'It has oceans, air to breathe, and one Moon.'],
  },
  {
    id: 'mars', name: 'Mars', file: 'mars.svg', color: '#E0603A', size: 0.53, period: 21, order: 4, moons: 2,
    facts: ['Mars is the red planet, because its dust is rusty.', 'It has the biggest volcano in the solar system.', 'Robots called rovers drive around on Mars.'],
  },
  {
    id: 'jupiter', name: 'Jupiter', file: 'jupiter.svg', color: '#D9A066', size: 11.2, period: 34, order: 5, moons: 'lots',
    look: 'repeating-linear-gradient(0deg, #D9A066 0 14%, #F1D3A6 14% 24%, #C2834A 24% 32%)',
    facts: ['Jupiter is the biggest planet.', 'Its Great Red Spot is a storm bigger than Earth.', 'It has lots and lots of moons.'],
  },
  {
    id: 'saturn', name: 'Saturn', file: 'saturn.svg', color: '#E8D08A', size: 9.4, period: 48, order: 6, moons: 'lots', ring: true,
    facts: ['Saturn has beautiful rings made of ice and rock.', 'It is so light it would float in a giant bath!', 'It has more moons than any other planet.'],
  },
  {
    id: 'uranus', name: 'Uranus', file: 'uranus.svg', color: '#8FE3E8', size: 4, period: 66, order: 7, moons: 'lots',
    facts: ['Uranus spins on its side, like a rolling ball.', 'It is an ice giant, and it looks blue-green.', 'It is very, very cold.'],
  },
  {
    id: 'neptune', name: 'Neptune', file: 'neptune.svg', color: '#3D5AFE', size: 3.9, period: 84, order: 8, moons: 'lots',
    facts: ['Neptune is the farthest planet from the Sun.', 'It has the fastest winds in the solar system.', 'One trip round the Sun takes 165 years!'],
  },
];

const ORDINALS = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'];
export const ordinal = (n: number) => ORDINALS[n] ?? String(n);
