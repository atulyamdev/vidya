import type { Pack } from './types';

/**
 * Built-in picture packs, shipped in public/packs/<pack>/ and cached for offline use.
 * All drawings are original to this project (no third-party licence).
 * Pack ids are stable: they are part of saved work and per-picture settings.
 */
export const PACKS: Pack[] = [
  {
    id: 'space',
    title: 'Space',
    emoji: '🚀',
    items: [
      { id: 'sun', title: 'Sun', file: 'sun.svg', tags: ['space'] },
      { id: 'mercury', title: 'Mercury', file: 'mercury.svg', tags: ['space'] },
      { id: 'venus', title: 'Venus', file: 'venus.svg', tags: ['space'] },
      { id: 'earth', title: 'Earth', file: 'earth.svg', tags: ['space'] },
      { id: 'moon', title: 'Moon', file: 'moon.svg', tags: ['space'] },
      { id: 'mars', title: 'Mars', file: 'mars.svg', tags: ['space'] },
      { id: 'jupiter', title: 'Jupiter', file: 'jupiter.svg', tags: ['space'] },
      { id: 'saturn', title: 'Saturn', file: 'saturn.svg', tags: ['space'] },
      { id: 'uranus', title: 'Uranus', file: 'uranus.svg', tags: ['space'] },
      { id: 'neptune', title: 'Neptune', file: 'neptune.svg', tags: ['space'] },
      { id: 'solar-system', title: 'Solar system', file: 'solar-system.svg', tags: ['space'] },
      { id: 'rocket', title: 'Rocket', file: 'rocket.svg', tags: ['space'] },
      { id: 'astronaut', title: 'Astronaut', file: 'astronaut.svg', tags: ['space'] },
      { id: 'satellite', title: 'Satellite', file: 'satellite.svg', tags: ['space'] },
      { id: 'space-station', title: 'Space station', file: 'space-station.svg', tags: ['space'] },
      { id: 'telescope', title: 'Telescope', file: 'telescope.svg', tags: ['space'] },
      { id: 'comet', title: 'Comet', file: 'comet.svg', tags: ['space'] },
    ],
  },
  {
    id: 'lab',
    title: 'Science',
    emoji: '🔬',
    items: [
      { id: 'beaker', title: 'Beaker', file: 'beaker.svg', tags: ['science'] },
      { id: 'flask', title: 'Flask', file: 'flask.svg', tags: ['science'] },
      { id: 'test-tube', title: 'Test tubes', file: 'test-tube.svg', tags: ['science'] },
      { id: 'microscope', title: 'Microscope', file: 'microscope.svg', tags: ['science'] },
      { id: 'magnifier', title: 'Magnifying glass', file: 'magnifier.svg', tags: ['science'] },
      { id: 'magnet', title: 'Magnet', file: 'magnet.svg', tags: ['science'] },
      { id: 'light-bulb', title: 'Light bulb', file: 'light-bulb.svg', tags: ['science'] },
      { id: 'atom', title: 'Atom', file: 'atom.svg', tags: ['science'] },
      { id: 'dna', title: 'DNA', file: 'dna.svg', tags: ['science'] },
      { id: 'molecule', title: 'Molecule', file: 'molecule.svg', tags: ['science'] },
      { id: 'globe', title: 'Globe', file: 'globe.svg', tags: ['science'] },
      { id: 'compass', title: 'Compass', file: 'compass.svg', tags: ['science'] },
      { id: 'battery', title: 'Battery', file: 'battery.svg', tags: ['science'] },
      { id: 'thermometer', title: 'Thermometer', file: 'thermometer.svg', tags: ['science'] },
      { id: 'gears', title: 'Gears', file: 'gears.svg', tags: ['science'] },
    ],
  },
  {
    id: 'body',
    title: 'My body',
    emoji: '❤️',
    items: [
      { id: 'eye', title: 'Eye', file: 'eye.svg', tags: ['body'] },
      { id: 'ear', title: 'Ear', file: 'ear.svg', tags: ['body'] },
      { id: 'nose', title: 'Nose', file: 'nose.svg', tags: ['body'] },
      { id: 'tooth', title: 'Tooth', file: 'tooth.svg', tags: ['body'] },
      { id: 'hand', title: 'Hand', file: 'hand.svg', tags: ['body'] },
      { id: 'heart', title: 'Heart', file: 'heart.svg', tags: ['body'] },
      { id: 'lungs', title: 'Lungs', file: 'lungs.svg', tags: ['body'] },
      { id: 'brain', title: 'Brain', file: 'brain.svg', tags: ['body'] },
      { id: 'bone', title: 'Bone', file: 'bone.svg', tags: ['body'] },
    ],
  },
  {
    id: 'tech',
    title: 'Computers & gadgets',
    emoji: '💻',
    items: [
      { id: 'monitor', title: 'Computer monitor', file: 'monitor.svg', tags: ['technology'] },
      { id: 'laptop', title: 'Laptop', file: 'laptop.svg', tags: ['technology'] },
      { id: 'keyboard', title: 'Keyboard', file: 'keyboard.svg', tags: ['technology'] },
      { id: 'mouse', title: 'Computer mouse', file: 'mouse.svg', tags: ['technology'] },
      { id: 'mobile', title: 'Mobile phone', file: 'mobile.svg', tags: ['technology'] },
      { id: 'tablet', title: 'Tablet', file: 'tablet.svg', tags: ['technology'] },
      { id: 'headphones', title: 'Headphones', file: 'headphones.svg', tags: ['technology'] },
      { id: 'printer', title: 'Printer', file: 'printer.svg', tags: ['technology'] },
      { id: 'camera', title: 'Camera', file: 'camera.svg', tags: ['technology'] },
      { id: 'tv', title: 'Television', file: 'tv.svg', tags: ['technology'] },
      { id: 'game-controller', title: 'Game controller', file: 'game-controller.svg', tags: ['technology'] },
      { id: 'robot', title: 'Robot', file: 'robot.svg', tags: ['technology'] },
    ],
  },
  {
    id: 'vehicles',
    title: 'Vehicles',
    emoji: '🚗',
    items: [
      { id: 'car', title: 'Car', file: 'car.svg', tags: ['vehicles'] },
      { id: 'bus', title: 'Bus', file: 'bus.svg', tags: ['vehicles'] },
      { id: 'truck', title: 'Truck', file: 'truck.svg', tags: ['vehicles'] },
      { id: 'fire-truck', title: 'Fire truck', file: 'fire-truck.svg', tags: ['vehicles'] },
      { id: 'tractor', title: 'Tractor', file: 'tractor.svg', tags: ['vehicles'] },
      { id: 'train', title: 'Train', file: 'train.svg', tags: ['vehicles'] },
      { id: 'bicycle', title: 'Bicycle', file: 'bicycle.svg', tags: ['vehicles'] },
      { id: 'motorbike', title: 'Motorbike', file: 'motorbike.svg', tags: ['vehicles'] },
      { id: 'airplane', title: 'Aeroplane', file: 'airplane.svg', tags: ['vehicles'] },
      { id: 'helicopter', title: 'Helicopter', file: 'helicopter.svg', tags: ['vehicles'] },
      { id: 'boat', title: 'Boat', file: 'boat.svg', tags: ['vehicles'] },
    ],
  },
  {
    id: 'home',
    title: 'Around the house',
    emoji: '🏠',
    items: [
      { id: 'house', title: 'House', file: 'house.svg', tags: ['home'] },
      { id: 'chair', title: 'Chair', file: 'chair.svg', tags: ['home'] },
      { id: 'clock', title: 'Clock', file: 'clock.svg', tags: ['home'] },
      { id: 'lamp', title: 'Lamp', file: 'lamp.svg', tags: ['home'] },
      { id: 'cup', title: 'Cup', file: 'cup.svg', tags: ['home'] },
      { id: 'book', title: 'Book', file: 'book.svg', tags: ['home'] },
      { id: 'pencil', title: 'Pencil', file: 'pencil.svg', tags: ['home'] },
      { id: 'key', title: 'Key', file: 'key.svg', tags: ['home'] },
      { id: 'glasses', title: 'Glasses', file: 'glasses.svg', tags: ['home'] },
      { id: 'umbrella', title: 'Umbrella', file: 'umbrella.svg', tags: ['home'] },
      { id: 'shoe', title: 'Shoe', file: 'shoe.svg', tags: ['home'] },
      { id: 'ball', title: 'Ball', file: 'ball.svg', tags: ['home'] },
      { id: 'teddy-bear', title: 'Teddy bear', file: 'teddy-bear.svg', tags: ['home'] },
    ],
  },
  {
    id: 'nature',
    title: 'Nature & weather',
    emoji: '🌳',
    items: [
      { id: 'tree', title: 'Tree', file: 'tree.svg', tags: ['nature'] },
      { id: 'flower', title: 'Flower', file: 'flower.svg', tags: ['nature'] },
      { id: 'leaf', title: 'Leaf', file: 'leaf.svg', tags: ['nature'] },
      { id: 'mountain', title: 'Mountain', file: 'mountain.svg', tags: ['nature'] },
      { id: 'volcano', title: 'Volcano', file: 'volcano.svg', tags: ['nature'] },
      { id: 'rainbow', title: 'Rainbow', file: 'rainbow.svg', tags: ['nature'] },
      { id: 'cloud', title: 'Rain cloud', file: 'cloud.svg', tags: ['nature'] },
      { id: 'sun-cloud', title: 'Sun and cloud', file: 'sun-cloud.svg', tags: ['nature'] },
    ],
  },
  {
    id: 'food',
    title: 'Food',
    emoji: '🍎',
    items: [
      { id: 'apple', title: 'Apple', file: 'apple.svg', tags: ['food'] },
      { id: 'banana', title: 'Banana', file: 'banana.svg', tags: ['food'] },
      { id: 'strawberry', title: 'Strawberry', file: 'strawberry.svg', tags: ['food'] },
      { id: 'watermelon', title: 'Watermelon', file: 'watermelon.svg', tags: ['food'] },
      {
        id: 'carrot', title: 'Carrot', file: 'carrot.svg', tags: ['food'],
        facts: [
          "A carrot is a root that grows under the ground.",
          "Carrots have vitamin A, which helps your eyes.",
          "The very first carrots were purple!",
        ],
      },
      { id: 'pizza', title: 'Pizza', file: 'pizza.svg', tags: ['food'] },
      { id: 'cupcake', title: 'Cupcake', file: 'cupcake.svg', tags: ['food'] },
      { id: 'ice-cream', title: 'Ice cream', file: 'ice-cream.svg', tags: ['food'] },
    ],
  },
  {
    id: 'animals',
    title: 'Animals',
    emoji: '🐾',
    items: [
      { id: 'cat', title: 'Cat', file: 'cat.svg', tags: ['animals'] },
      { id: 'dog', title: 'Dog', file: 'dog.svg', tags: ['animals'] },
      { id: 'rabbit', title: 'Rabbit', file: 'rabbit.svg', tags: ['animals'] },
      { id: 'fish', title: 'Fish', file: 'fish.svg', tags: ['animals'] },
      { id: 'bird', title: 'Bird', file: 'bird.svg', tags: ['animals'] },
      { id: 'owl', title: 'Owl', file: 'owl.svg', tags: ['animals'] },
      { id: 'butterfly', title: 'Butterfly', file: 'butterfly.svg', tags: ['animals'] },
      { id: 'snail', title: 'Snail', file: 'snail.svg', tags: ['animals'] },
      { id: 'turtle', title: 'Turtle', file: 'turtle.svg', tags: ['animals'] },
      { id: 'elephant', title: 'Elephant', file: 'elephant.svg', tags: ['animals'] },
    ],
  },
  {
    id: 'sea',
    title: 'Sea animals',
    emoji: '🐠',
    items: [
      {
        id: 'whale', title: 'Whale', file: 'whale.svg', tags: ['sea'],
        facts: [
          "Blue whales are the biggest animals that have ever lived.",
          "Whales breathe air through a blowhole on top of their head.",
          "Some whales sing long songs to each other.",
        ],
      },
      {
        id: 'dolphin', title: 'Dolphin', file: 'dolphin.svg', tags: ['sea'],
        facts: [
          "Dolphins are very clever and love to play.",
          "They talk with clicks and whistles.",
          "A dolphin sleeps with half of its brain at a time.",
        ],
      },
      {
        id: 'shark', title: 'Shark', file: 'shark.svg', tags: ['sea'],
        facts: [
          "Sharks lived on Earth before the dinosaurs.",
          "A shark grows new teeth all its life, thousands of them!",
          "A shark has no bones. Its skeleton is bendy, like your ears.",
        ],
      },
      {
        id: 'octopus', title: 'Octopus', file: 'octopus.svg', tags: ['sea'],
        facts: [
          "An octopus has eight arms.",
          "It has three hearts and blue blood.",
          "An octopus can change colour to hide.",
        ],
      },
      {
        id: 'jellyfish', title: 'Jellyfish', file: 'jellyfish.svg', tags: ['sea'],
        facts: [
          "A jellyfish has no brain, no heart and no bones.",
          "It is almost all water.",
          "Some jellyfish glow in the dark.",
        ],
      },
      {
        id: 'crab', title: 'Crab', file: 'crab.svg', tags: ['sea'],
        facts: [
          "Crabs walk sideways.",
          "A crab has ten legs. The front two are claws.",
          "When a crab grows, it climbs out of its old shell and grows a new one.",
        ],
      },
      {
        id: 'starfish', title: 'Starfish', file: 'starfish.svg', tags: ['sea'],
        facts: [
          "A starfish is not a fish. Its real name is sea star.",
          "If a sea star loses an arm, it can grow a new one.",
          "It has a tiny eye at the end of each arm.",
        ],
      },
      {
        id: 'seahorse', title: 'Seahorse', file: 'seahorse.svg', tags: ['sea'],
        facts: [
          "A seahorse swims standing up.",
          "Seahorse dads carry the babies in a pouch.",
          "It holds on to seaweed with its curly tail.",
        ],
      },
      {
        id: 'sea-turtle', title: 'Sea turtle', file: 'sea-turtle.svg', tags: ['sea'],
        facts: [
          "Sea turtles have lived in the sea for millions of years.",
          "Mother turtles lay their eggs in the sand on the beach.",
          "A resting sea turtle can hold its breath for hours.",
        ],
      },
      {
        id: 'seal', title: 'Seal', file: 'seal.svg', tags: ['sea'],
        facts: [
          "A seal has a thick layer of fat called blubber to keep warm.",
          "Seals can sleep in the water.",
          "A baby seal is called a pup.",
        ],
      },
      {
        id: 'clownfish', title: 'Clownfish', file: 'clownfish.svg', tags: ['sea'],
        facts: [
          "Clownfish live in sea plants called anemones that sting other fish.",
          "They are orange with white stripes.",
          "Clownfish are all born boys. Some grow up to be girls!",
        ],
      },
      {
        id: 'manatee', title: 'Manatee', file: 'manatee.svg', tags: ['sea'],
        facts: [
          "Manatees are also called sea cows.",
          "They are gentle and eat only plants.",
          "Their closest cousins are elephants.",
        ],
      },
    ],
  },
  {
    id: 'veg',
    title: 'Vegetables',
    emoji: '🥦',
    items: [
      {
        id: 'broccoli', title: 'Broccoli', file: 'broccoli.svg', tags: ['vegetables'],
        facts: [
          "Broccoli looks like a little tree.",
          "The bumpy top is lots of tiny flowers that have not opened yet.",
          "Broccoli has lots of vitamin C.",
        ],
      },
      {
        id: 'tomato', title: 'Tomato', file: 'tomato.svg', tags: ['vegetables'],
        facts: [
          "A tomato is really a fruit, because it has seeds inside.",
          "Ketchup is made from tomatoes.",
          "Tomatoes can be red, yellow, orange, green or even purple.",
        ],
      },
      {
        id: 'potato', title: 'Potato', file: 'potato.svg', tags: ['vegetables'],
        facts: [
          "Potatoes grow under the ground.",
          "We make chips and mashed potato from them.",
          "The potato was the first vegetable grown in space.",
        ],
      },
      {
        id: 'peas', title: 'Peas', file: 'peas.svg', tags: ['vegetables'],
        facts: [
          "Peas grow inside a pod.",
          "One pod can hold five to ten peas.",
          "Each pea is a seed that could grow a new plant.",
        ],
      },
      {
        id: 'corn', title: 'Corn', file: 'corn.svg', tags: ['vegetables'],
        facts: [
          "One corn cob has hundreds of kernels.",
          "Popcorn is made from corn that pops when it gets hot.",
          "Corn plants can grow taller than a grown-up.",
        ],
      },
      {
        id: 'pumpkin', title: 'Pumpkin', file: 'pumpkin.svg', tags: ['vegetables'],
        facts: [
          "Pumpkins grow on long, curly vines.",
          "The biggest pumpkins weigh as much as a small car.",
          "A pumpkin is a fruit too, because it has seeds inside.",
        ],
      },
      {
        id: 'cucumber', title: 'Cucumber', file: 'cucumber.svg', tags: ['vegetables'],
        facts: [
          "A cucumber is almost all water.",
          "Pickles are cucumbers kept in salty or sour water.",
          "Cucumbers grow on climbing vines.",
        ],
      },
      {
        id: 'onion', title: 'Onion', file: 'onion.svg', tags: ['vegetables'],
        facts: [
          "Cutting an onion can make your eyes water.",
          "An onion is made of many layers.",
          "Each layer is a kind of leaf.",
        ],
      },
      {
        id: 'aubergine', title: 'Aubergine', file: 'aubergine.svg', tags: ['vegetables'],
        facts: [
          "An aubergine is also called eggplant or brinjal.",
          "Some aubergines are white, like an egg.",
          "It is in the same family as tomatoes and potatoes.",
        ],
      },
      {
        id: 'cabbage', title: 'Cabbage', file: 'cabbage.svg', tags: ['vegetables'],
        facts: [
          "A cabbage is a tight ball of leaves.",
          "Cabbages can be green, white or purple.",
          "Sauerkraut is made from cabbage.",
        ],
      },
      {
        id: 'mushroom', title: 'Mushroom', file: 'mushroom.svg', tags: ['vegetables'],
        facts: [
          "A mushroom is not a plant. It is a fungus.",
          "Mushrooms grow from tiny specks called spores.",
          "Never eat a mushroom you find outside. Some are poisonous.",
        ],
      },
    ],
  },
  {
    id: 'vitamins',
    title: 'Vitamins',
    emoji: '💊',
    items: [
      {
        id: 'vitamin-a', title: 'Vitamin A', file: 'vitamin-a.svg', tags: ['vitamins'],
        facts: [
          "Vitamin A helps your eyes see in the dark.",
          "It keeps your skin healthy.",
          "It is in carrots, sweet potatoes, mangoes and spinach.",
        ],
      },
      {
        id: 'vitamin-b', title: 'Vitamin B', file: 'vitamin-b.svg', tags: ['vitamins'],
        facts: [
          "B vitamins help your body get energy from food.",
          "There are lots of B vitamins, like a family.",
          "They are in eggs, milk, beans and bread.",
        ],
      },
      {
        id: 'vitamin-c', title: 'Vitamin C', file: 'vitamin-c.svg', tags: ['vitamins'],
        facts: [
          "Vitamin C helps cuts and scrapes get better.",
          "It helps your body fight germs.",
          "It is in oranges, strawberries, guavas and peppers.",
        ],
      },
      {
        id: 'vitamin-d', title: 'Vitamin D', file: 'vitamin-d.svg', tags: ['vitamins'],
        facts: [
          "Vitamin D makes your bones and teeth strong.",
          "Your skin makes vitamin D when you play in the sunshine.",
          "It is also in eggs, fish and milk.",
        ],
      },
      {
        id: 'vitamin-e', title: 'Vitamin E', file: 'vitamin-e.svg', tags: ['vitamins'],
        facts: [
          "Vitamin E keeps the tiny parts of your body safe.",
          "It helps your skin stay healthy.",
          "It is in nuts, seeds and green leaves.",
        ],
      },
      {
        id: 'vitamin-k', title: 'Vitamin K', file: 'vitamin-k.svg', tags: ['vitamins'],
        facts: [
          "Vitamin K helps a cut stop bleeding.",
          "It helps make your bones strong.",
          "It is in spinach, broccoli and other green vegetables.",
        ],
      },
    ],
  },
];
