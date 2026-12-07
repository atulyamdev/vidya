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
      {
        id: 'sun', title: 'Sun', file: 'sun.svg', tags: ['space'],
        facts: [
          "The Sun is a star, the closest star to Earth.",
          "It is so big that a million Earths could fit inside it.",
          "Never look straight at the Sun. It can hurt your eyes.",
        ],
      },
      {
        id: 'mercury', title: 'Mercury', file: 'mercury.svg', tags: ['space'],
        facts: [
          "Mercury is the closest planet to the Sun.",
          "It is the smallest planet.",
          "A year on Mercury is only 88 days.",
        ],
      },
      {
        id: 'venus', title: 'Venus', file: 'venus.svg', tags: ['space'],
        facts: [
          "Venus is the hottest planet.",
          "It is covered in thick clouds.",
          "Venus spins the other way from most planets.",
        ],
      },
      {
        id: 'earth', title: 'Earth', file: 'earth.svg', tags: ['space'],
        facts: [
          "Earth is our home planet.",
          "It is the only planet we know with living things.",
          "Most of Earth is covered in water.",
        ],
      },
      {
        id: 'moon', title: 'Moon', file: 'moon.svg', tags: ['space'],
        facts: [
          "The Moon goes around the Earth.",
          "Astronauts have walked on the Moon.",
          "The Moon has no air, so there is no wind.",
        ],
      },
      {
        id: 'mars', title: 'Mars', file: 'mars.svg', tags: ['space'],
        facts: [
          "Mars is called the red planet.",
          "It has the tallest volcano in the solar system.",
          "Robots called rovers drive around on Mars.",
        ],
      },
      {
        id: 'jupiter', title: 'Jupiter', file: 'jupiter.svg', tags: ['space'],
        facts: [
          "Jupiter is the biggest planet.",
          "It has a giant storm called the Great Red Spot.",
          "Jupiter is made mostly of gas.",
        ],
      },
      {
        id: 'saturn', title: 'Saturn', file: 'saturn.svg', tags: ['space'],
        facts: [
          "Saturn has beautiful rings made of ice and rock.",
          "Saturn is so light it would float in a giant bath.",
          "It has lots and lots of moons.",
        ],
      },
      {
        id: 'uranus', title: 'Uranus', file: 'uranus.svg', tags: ['space'],
        facts: [
          "Uranus spins on its side, like a rolling ball.",
          "It is an icy, blue-green planet.",
          "It was the first planet found with a telescope.",
        ],
      },
      {
        id: 'neptune', title: 'Neptune', file: 'neptune.svg', tags: ['space'],
        facts: [
          "Neptune is the farthest planet from the Sun.",
          "It has the fastest winds in the solar system.",
          "It is very cold and dark there.",
        ],
      },
      {
        id: 'solar-system', title: 'Solar system', file: 'solar-system.svg', tags: ['space'],
        facts: [
          "The solar system is the Sun and everything that goes around it.",
          "There are eight planets.",
          "Planets go around the Sun on paths called orbits.",
        ],
      },
      {
        id: 'rocket', title: 'Rocket', file: 'rocket.svg', tags: ['space'],
        facts: [
          "A rocket pushes fire down so it can fly up.",
          "Rockets carry astronauts and satellites into space.",
          "A rocket must go very, very fast to reach space.",
        ],
      },
      {
        id: 'astronaut', title: 'Astronaut', file: 'astronaut.svg', tags: ['space'],
        facts: [
          "An astronaut is a person who travels to space.",
          "Astronauts float in their spaceship.",
          "They wear space suits to breathe outside.",
        ],
      },
      {
        id: 'satellite', title: 'Satellite', file: 'satellite.svg', tags: ['space'],
        facts: [
          "A satellite goes round and round the Earth.",
          "Satellites help with phones, TV and weather reports.",
          "The Moon is a natural satellite.",
        ],
      },
      {
        id: 'space-station', title: 'Space station', file: 'space-station.svg', tags: ['space'],
        facts: [
          "Astronauts live and work on the space station.",
          "It goes around the Earth about every 90 minutes.",
          "Astronauts there see 16 sunrises every day.",
        ],
      },
      {
        id: 'telescope', title: 'Telescope', file: 'telescope.svg', tags: ['space'],
        facts: [
          "A telescope makes faraway things look closer.",
          "Scientists use telescopes to look at stars and planets.",
          "Some telescopes are out in space.",
        ],
      },
      {
        id: 'comet', title: 'Comet', file: 'comet.svg', tags: ['space'],
        facts: [
          "A comet is a ball of ice and dust.",
          "Near the Sun it grows a long, glowing tail.",
          "Comets travel around the Sun too.",
        ],
      },
    ],
  },
  {
    id: 'lab',
    title: 'Science',
    emoji: '🔬',
    items: [
      {
        id: 'beaker', title: 'Beaker', file: 'beaker.svg', tags: ['science'],
        facts: [
          "A beaker is a cup that scientists use.",
          "The lines on the side help measure liquids.",
        ],
      },
      {
        id: 'flask', title: 'Flask', file: 'flask.svg', tags: ['science'],
        facts: [
          "A flask has a wide bottom and a narrow neck.",
          "The narrow neck stops liquids splashing out when you swirl it.",
        ],
      },
      {
        id: 'test-tube', title: 'Test tubes', file: 'test-tube.svg', tags: ['science'],
        facts: [
          "Test tubes hold small amounts of things to test.",
          "They stand up in a rack.",
        ],
      },
      {
        id: 'microscope', title: 'Microscope', file: 'microscope.svg', tags: ['science'],
        facts: [
          "A microscope makes tiny things look big.",
          "With one you can see tiny living things in a drop of pond water.",
        ],
      },
      {
        id: 'magnifier', title: 'Magnifying glass', file: 'magnifier.svg', tags: ['science'],
        facts: [
          "A magnifying glass makes things look bigger.",
          "Scientists use one to look closely at bugs and leaves.",
        ],
      },
      {
        id: 'magnet', title: 'Magnet', file: 'magnet.svg', tags: ['science'],
        facts: [
          "Magnets pull things made of iron.",
          "Every magnet has a north end and a south end.",
          "Two north ends push each other away.",
        ],
      },
      {
        id: 'light-bulb', title: 'Light bulb', file: 'light-bulb.svg', tags: ['science'],
        facts: [
          "A light bulb glows when electricity goes through it.",
          "Switch off lights you are not using to save energy.",
        ],
      },
      {
        id: 'atom', title: 'Atom', file: 'atom.svg', tags: ['science'],
        facts: [
          "Everything is made of atoms.",
          "Atoms are far too small to see.",
        ],
      },
      {
        id: 'dna', title: 'DNA', file: 'dna.svg', tags: ['science'],
        facts: [
          "DNA is like a recipe for a living thing.",
          "It is shaped like a twisty ladder.",
        ],
      },
      {
        id: 'molecule', title: 'Molecule', file: 'molecule.svg', tags: ['science'],
        facts: [
          "A molecule is atoms joined together.",
          "A tiny bit of water is made of three atoms.",
        ],
      },
      {
        id: 'globe', title: 'Globe', file: 'globe.svg', tags: ['science'],
        facts: [
          "A globe is a round map of the Earth.",
          "Blue shows the sea, and other colours show land.",
        ],
      },
      {
        id: 'compass', title: 'Compass', file: 'compass.svg', tags: ['science'],
        facts: [
          "A compass needle points north.",
          "It helps people find their way.",
        ],
      },
      {
        id: 'battery', title: 'Battery', file: 'battery.svg', tags: ['science'],
        facts: [
          "A battery stores electricity.",
          "Batteries make toys, torches and remotes work.",
        ],
      },
      {
        id: 'thermometer', title: 'Thermometer', file: 'thermometer.svg', tags: ['science'],
        facts: [
          "A thermometer tells how hot or cold something is.",
          "Doctors use one to check if you have a fever.",
        ],
      },
      {
        id: 'gears', title: 'Gears', file: 'gears.svg', tags: ['science'],
        facts: [
          "Gears are wheels with teeth.",
          "When one gear turns, it turns the next one.",
          "Clocks and bikes use gears.",
        ],
      },
    ],
  },
  {
    id: 'body',
    title: 'My body',
    emoji: '❤️',
    items: [
      {
        id: 'eye', title: 'Eye', file: 'eye.svg', tags: ['body'],
        facts: [
          "Your eyes help you see.",
          "Blinking keeps your eyes clean and wet.",
          "The black dot in your eye gets bigger in the dark.",
        ],
      },
      {
        id: 'ear', title: 'Ear', file: 'ear.svg', tags: ['body'],
        facts: [
          "Your ears help you hear.",
          "They also help you keep your balance.",
        ],
      },
      {
        id: 'nose', title: 'Nose', file: 'nose.svg', tags: ['body'],
        facts: [
          "Your nose helps you smell and breathe.",
          "Smelling helps you taste your food.",
        ],
      },
      {
        id: 'tooth', title: 'Tooth', file: 'tooth.svg', tags: ['body'],
        facts: [
          "Children have 20 baby teeth.",
          "Grown-ups have 32 teeth.",
          "Brush twice a day to keep them strong.",
        ],
      },
      {
        id: 'hand', title: 'Hand', file: 'hand.svg', tags: ['body'],
        facts: [
          "Each hand has five fingers.",
          "Your fingerprints are different from everyone else's.",
        ],
      },
      {
        id: 'heart', title: 'Heart', file: 'heart.svg', tags: ['body'],
        facts: [
          "Your heart pumps blood all around your body.",
          "It is about as big as your fist.",
          "It beats faster when you run.",
        ],
      },
      {
        id: 'lungs', title: 'Lungs', file: 'lungs.svg', tags: ['body'],
        facts: [
          "Your lungs fill with air when you breathe in.",
          "You have two lungs.",
        ],
      },
      {
        id: 'brain', title: 'Brain', file: 'brain.svg', tags: ['body'],
        facts: [
          "Your brain tells your body what to do.",
          "It helps you think, learn and remember.",
        ],
      },
      {
        id: 'bone', title: 'Bone', file: 'bone.svg', tags: ['body'],
        facts: [
          "Bones hold your body up.",
          "A grown-up has 206 bones.",
          "Milk and cheese help make bones strong.",
        ],
      },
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
      {
        id: 'car', title: 'Car', file: 'car.svg', tags: ['vehicles'],
        facts: [
          "Cars have four wheels.",
          "Always wear your seat belt in a car.",
        ],
      },
      {
        id: 'bus', title: 'Bus', file: 'bus.svg', tags: ['vehicles'],
        facts: [
          "A bus can carry lots of people at once.",
          "Some buses have two floors. They are called double-deckers.",
        ],
      },
      {
        id: 'truck', title: 'Truck', file: 'truck.svg', tags: ['vehicles'],
        facts: [
          "Trucks carry heavy things from place to place.",
          "Some big trucks have eighteen wheels.",
        ],
      },
      {
        id: 'fire-truck', title: 'Fire truck', file: 'fire-truck.svg', tags: ['vehicles'],
        facts: [
          "Fire trucks carry water hoses and long ladders.",
          "Their loud sirens tell cars to move out of the way.",
        ],
      },
      {
        id: 'tractor', title: 'Tractor', file: 'tractor.svg', tags: ['vehicles'],
        facts: [
          "Tractors help farmers in the fields.",
          "Big back wheels help them go through mud.",
        ],
      },
      {
        id: 'train', title: 'Train', file: 'train.svg', tags: ['vehicles'],
        facts: [
          "Trains run on tracks.",
          "Long trains have many carriages joined together.",
          "Some trains go faster than 300 kilometres an hour.",
        ],
      },
      {
        id: 'bicycle', title: 'Bicycle', file: 'bicycle.svg', tags: ['vehicles'],
        facts: [
          "A bicycle has two wheels and pedals.",
          "Riding a bike is good exercise.",
          "Always wear a helmet.",
        ],
      },
      {
        id: 'motorbike', title: 'Motorbike', file: 'motorbike.svg', tags: ['vehicles'],
        facts: [
          "A motorbike has two wheels and an engine.",
          "Riders wear a helmet to stay safe.",
        ],
      },
      {
        id: 'airplane', title: 'Aeroplane', file: 'airplane.svg', tags: ['vehicles'],
        facts: [
          "Aeroplanes fly high above the clouds.",
          "The pilot flies the plane.",
          "Wings help the plane stay up in the air.",
        ],
      },
      {
        id: 'helicopter', title: 'Helicopter', file: 'helicopter.svg', tags: ['vehicles'],
        facts: [
          "A helicopter has spinning blades on top.",
          "It can fly straight up and stay still in the air.",
        ],
      },
      {
        id: 'boat', title: 'Boat', file: 'boat.svg', tags: ['vehicles'],
        facts: [
          "Boats float on water.",
          "Sailing boats use the wind to move.",
        ],
      },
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
      {
        id: 'tree', title: 'Tree', file: 'tree.svg', tags: ['nature'],
        facts: [
          "Trees make the oxygen we breathe.",
          "Count the rings inside a tree trunk to know how old it is.",
          "Some trees live for thousands of years.",
        ],
      },
      {
        id: 'flower', title: 'Flower', file: 'flower.svg', tags: ['nature'],
        facts: [
          "Flowers make seeds so new plants can grow.",
          "Bees visit flowers to drink sweet nectar.",
        ],
      },
      {
        id: 'leaf', title: 'Leaf', file: 'leaf.svg', tags: ['nature'],
        facts: [
          "Leaves use sunlight to make food for the plant.",
          "Many leaves turn red and yellow in autumn.",
        ],
      },
      {
        id: 'mountain', title: 'Mountain', file: 'mountain.svg', tags: ['nature'],
        facts: [
          "Mountains are very tall hills.",
          "The tallest mountain is Mount Everest.",
          "It is cold at the top of high mountains.",
        ],
      },
      {
        id: 'volcano', title: 'Volcano', file: 'volcano.svg', tags: ['nature'],
        facts: [
          "A volcano can let out hot, melted rock.",
          "Melted rock is called lava.",
          "Some islands were made by volcanoes.",
        ],
      },
      {
        id: 'rainbow', title: 'Rainbow', file: 'rainbow.svg', tags: ['nature'],
        facts: [
          "A rainbow comes when sunlight shines through raindrops.",
          "A rainbow has seven colours.",
          "To see one, stand with the Sun behind you.",
        ],
      },
      {
        id: 'cloud', title: 'Rain cloud', file: 'cloud.svg', tags: ['nature'],
        facts: [
          "Clouds are made of tiny drops of water.",
          "When the drops get big and heavy, they fall as rain.",
        ],
      },
      {
        id: 'sun-cloud', title: 'Sun and cloud', file: 'sun-cloud.svg', tags: ['nature'],
        facts: [
          "The Sun and clouds can share the sky.",
          "When a cloud covers the Sun, it feels cooler.",
        ],
      },
    ],
  },
  {
    id: 'food',
    title: 'Food',
    emoji: '🍎',
    items: [
      {
        id: 'apple', title: 'Apple', file: 'apple.svg', tags: ['food'],
        facts: [
          "Apples grow on trees.",
          "There are thousands of kinds of apples.",
          "Apples float in water.",
        ],
      },
      {
        id: 'banana', title: 'Banana', file: 'banana.svg', tags: ['food'],
        facts: [
          "Bananas grow in big bunches.",
          "Bananas give you lots of energy.",
          "A bunch of bananas is called a hand.",
        ],
      },
      {
        id: 'strawberry', title: 'Strawberry', file: 'strawberry.svg', tags: ['food'],
        facts: [
          "Strawberries have their seeds on the outside.",
          "One strawberry has about 200 seeds.",
        ],
      },
      {
        id: 'watermelon', title: 'Watermelon', file: 'watermelon.svg', tags: ['food'],
        facts: [
          "A watermelon is mostly water.",
          "It grows on a vine along the ground.",
        ],
      },
      {
        id: 'carrot', title: 'Carrot', file: 'carrot.svg', tags: ['food'],
        facts: [
          "A carrot is a root that grows under the ground.",
          "Carrots have vitamin A, which helps your eyes.",
          "The very first carrots were purple!",
        ],
      },
      {
        id: 'pizza', title: 'Pizza', file: 'pizza.svg', tags: ['food'],
        facts: [
          "Pizza first came from Italy.",
          "A round pizza is cut into slices.",
        ],
      },
      {
        id: 'cupcake', title: 'Cupcake', file: 'cupcake.svg', tags: ['food'],
        facts: [
          "A cupcake is a little cake baked in a paper cup.",
          "Cupcakes are a treat for special days.",
        ],
      },
      {
        id: 'ice-cream', title: 'Ice cream', file: 'ice-cream.svg', tags: ['food'],
        facts: [
          "Ice cream is milk and sugar, frozen.",
          "It melts quickly on a hot day.",
        ],
      },
    ],
  },
  {
    id: 'animals',
    title: 'Animals',
    emoji: '🐾',
    items: [
      {
        id: 'cat', title: 'Cat', file: 'cat.svg', tags: ['animals'],
        facts: [
          "Cats sleep for most of the day.",
          "A cat purrs when it is happy.",
          "Cats use their whiskers to feel their way.",
        ],
      },
      {
        id: 'dog', title: 'Dog', file: 'dog.svg', tags: ['animals'],
        facts: [
          "Dogs have a super sense of smell.",
          "A dog wags its tail when it is happy.",
          "A baby dog is called a puppy.",
        ],
      },
      {
        id: 'rabbit', title: 'Rabbit', file: 'rabbit.svg', tags: ['animals'],
        facts: [
          "Rabbits eat grass and vegetables.",
          "A rabbit's teeth never stop growing.",
          "Baby rabbits are called kits.",
        ],
      },
      {
        id: 'fish', title: 'Fish', file: 'fish.svg', tags: ['animals'],
        facts: [
          "Fish breathe through gills.",
          "Most fish are covered in scales.",
          "Fish live in water.",
        ],
      },
      {
        id: 'bird', title: 'Bird', file: 'bird.svg', tags: ['animals'],
        facts: [
          "All birds have feathers.",
          "Birds lay eggs.",
          "Most birds can fly.",
        ],
      },
      {
        id: 'owl', title: 'Owl', file: 'owl.svg', tags: ['animals'],
        facts: [
          "Owls hunt at night.",
          "An owl can turn its head a long way round.",
          "Owls fly very quietly.",
        ],
      },
      {
        id: 'butterfly', title: 'Butterfly', file: 'butterfly.svg', tags: ['animals'],
        facts: [
          "A butterfly starts life as a caterpillar.",
          "Butterflies taste with their feet.",
        ],
      },
      {
        id: 'snail', title: 'Snail', file: 'snail.svg', tags: ['animals'],
        facts: [
          "A snail carries its shell on its back.",
          "Snails glide along on a trail of slime.",
        ],
      },
      {
        id: 'turtle', title: 'Turtle', file: 'turtle.svg', tags: ['animals'],
        facts: [
          "A turtle has a hard shell to keep it safe.",
          "Some turtles live for over 100 years.",
        ],
      },
      {
        id: 'elephant', title: 'Elephant', file: 'elephant.svg', tags: ['animals'],
        facts: [
          "Elephants are the biggest animals on land.",
          "An elephant uses its trunk to drink, smell and pick things up.",
          "Elephants have very good memories.",
        ],
      },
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
