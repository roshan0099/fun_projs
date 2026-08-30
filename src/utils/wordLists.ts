import { CategoryInfo } from '../types';

export const CATEGORIES: CategoryInfo[] = [
  {
    id: 'fruits',
    name: 'Fruits & Berries',
    emoji: '🍓',
    iconName: 'Apple',
    description: 'Sweet, juicy and tropical fruits from around the globe',
    gradient: 'from-rose-500 to-amber-500',
    words: [
      'APPLE', 'BANANA', 'CHERRY', 'MANGO', 'ORANGE', 
      'PAPAYA', 'PEACH', 'PINEAPPLE', 'STRAWBERRY', 'WATERMELON', 
      'BLUEBERRY', 'COCONUT', 'AVOCADO', 'GUAVA', 'KIWI', 
      'LEMON', 'LYCHEE', 'RASPBERRY', 'POMEGRANATE', 'APRICOT',
      'BLACKBERRY', 'CRANBERRY', 'FIG', 'GRAPE', 'LIME', 'PLUM'
    ]
  },
  {
    id: 'cities',
    name: 'World Cities',
    emoji: '🌆',
    iconName: 'Building2',
    description: 'Iconic capitals and bustling metropolises worldwide',
    gradient: 'from-sky-500 to-indigo-500',
    words: [
      'TOKYO', 'PARIS', 'LONDON', 'NEWYORK', 'SYDNEY', 
      'CAIRO', 'ROME', 'DUBAI', 'BERLIN', 'BANGKOK', 
      'TORONTO', 'SEOUL', 'MADRID', 'ISTANBUL', 'SINGAPORE', 
      'AMSTERDAM', 'VIENNA', 'NAIROBI', 'MUMBAI', 'CHICAGO',
      'LISBON', 'ATHENS', 'DUBLIN', 'OSLO', 'HAVANA', 'KYOTO'
    ]
  },
  {
    id: 'countries',
    name: 'Countries',
    emoji: '🌍',
    iconName: 'Globe2',
    description: 'Nations across Europe, Asia, Americas, Africa and Oceania',
    gradient: 'from-emerald-500 to-teal-500',
    words: [
      'BRAZIL', 'CANADA', 'FRANCE', 'GERMANY', 'JAPAN', 
      'AUSTRALIA', 'EGYPT', 'ITALY', 'MEXICO', 'NORWAY', 
      'ARGENTINA', 'INDIA', 'SWEDEN', 'SPAIN', 'ICELAND', 
      'THAILAND', 'GREECE', 'PERU', 'MOROCCO', 'VIETNAM',
      'KENYA', 'CHILE', 'FINLAND', 'PORTUGAL', 'IRELAND', 'TURKEY'
    ]
  },
  {
    id: 'animals',
    name: 'Animals & Wildlife',
    emoji: '🦁',
    iconName: 'PawPrint',
    description: 'Fascinating wild creatures and lovable animals',
    gradient: 'from-amber-500 to-orange-600',
    words: [
      'ELEPHANT', 'TIGER', 'DOLPHIN', 'PENGUIN', 'GIRAFFE', 
      'KANGAROO', 'LEOPARD', 'OCTOPUS', 'CHEETAH', 'FLAMINGO', 
      'KOALA', 'PANDA', 'ZEBRA', 'CHAMELEON', 'GORILLA', 
      'OTTER', 'WOLF', 'EAGLE', 'JAGUAR', 'HEDGEHOG',
      'SLOTH', 'LEMUR', 'RHINOCEROS', 'PLATYPUS', 'MEERKAT', 'BADGER'
    ]
  },
  {
    id: 'space',
    name: 'Space & Cosmos',
    emoji: '🚀',
    iconName: 'Rocket',
    description: 'Celestial bodies, stars, galaxies and astronomy',
    gradient: 'from-purple-600 to-pink-500',
    words: [
      'GALAXY', 'NEBULA', 'ASTEROID', 'JUPITER', 'METEOR', 
      'SATURN', 'ECLIPSE', 'SUPERNOVA', 'COMET', 'TELESCOPE', 
      'MARS', 'ORBIT', 'SATELLITE', 'PULSAR', 'QUASAR', 
      'VENUS', 'COSMOS', 'GRAVITY', 'ASTRONAUT', 'ANDROMEDA',
      'MERCURY', 'NEPTUNE', 'VOYAGER', 'AURORA', 'CRATER', 'SOLAR'
    ]
  },
  {
    id: 'ocean',
    name: 'Ocean Life',
    emoji: '🐬',
    iconName: 'Waves',
    description: 'Deep sea creatures and vibrant coral reef marine life',
    gradient: 'from-cyan-500 to-blue-600',
    words: [
      'CORAL', 'SEAHORSE', 'JELLYFISH', 'SHARK', 'STARFISH', 
      'STINGRAY', 'WHALE', 'TURTLE', 'LOBSTER', 'ANEMONE', 
      'MANTA', 'WALRUS', 'BARRACUDA', 'DOLPHIN', 'SQUID', 
      'CLAM', 'SEAL', 'ORCA', 'CRAB', 'NARWHAL',
      'OCTOPUS', 'EEL', 'PENGUIN', 'PLANKTON', 'URSA', 'MANATEE'
    ]
  },
  {
    id: 'food',
    name: 'Delicious Foods',
    emoji: '🍕',
    iconName: 'UtensilsCrossed',
    description: 'Mouthwatering dishes, treats and global specialties',
    gradient: 'from-red-500 to-yellow-500',
    words: [
      'PIZZA', 'BURGER', 'SUSHI', 'TACO', 'PASTA', 
      'CROISSANT', 'WAFFLE', 'RAMEN', 'DUMPLING', 'BURRITO', 
      'LASAGNA', 'PANCAKE', 'PRETZEL', 'NACHOS', 'RISOTTO', 
      'CREPE', 'SANDWICH', 'BAGEL', 'CURRY', 'FONDUE',
      'PAELLA', 'FALAFEL', 'CHURRO', 'BROWNIE', 'NOODLE', 'GELATO'
    ]
  },
  {
    id: 'nature',
    name: 'Wonders of Nature',
    emoji: '🌲',
    iconName: 'Trees',
    description: 'Landscapes, weather phenomena and wilderness wonders',
    gradient: 'from-emerald-600 to-lime-500',
    words: [
      'VOLCANO', 'WATERFALL', 'GLACIER', 'CANYON', 'RAINBOW', 
      'DESERT', 'FOREST', 'MOUNTAIN', 'VALLEY', 'LAGOON', 
      'GEYSER', 'ISLAND', 'MEADOW', 'RIVER', 'TSUNAMI', 
      'HURRICANE', 'BLIZZARD', 'LIGHTNING', 'THUNDER', 'JUNGLE',
      'OASIS', 'REEF', 'CAVERN', 'SUNRISE', 'SUNSET', 'TUNDRA'
    ]
  }
];

export function getRandomWordsForCategory(
  categoryId: string,
  maxLen: number = 11,
  count: number = 10
): string[] {
  const category = CATEGORIES.find(c => c.id === categoryId) || CATEGORIES[0];
  const shuffled = [...category.words].sort(() => Math.random() - 0.5);
  
  // Filter out any duplicates and pick unique words
  const uniqueWords: string[] = [];
  for (const word of shuffled) {
    const clean = word.toUpperCase().replace(/[^A-Z]/g, '');
    if (clean.length >= 3 && clean.length <= maxLen && !uniqueWords.includes(clean)) {
      uniqueWords.push(clean);
      if (uniqueWords.length === count) break;
    }
  }
  
  return uniqueWords;
}

