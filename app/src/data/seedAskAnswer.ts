import type { AskAnswerItem, AskCategory } from '../types/models';

export const ASK_CATEGORIES: { name: AskCategory; emoji: string; color: string }[] = [
  { name: 'Science', emoji: '🔬', color: 'bg-sky-100 text-sky-900 border-sky-200' },
  { name: 'Nature', emoji: '🌿', color: 'bg-emerald-100 text-emerald-900 border-emerald-200' },
  { name: 'Animals', emoji: '🦁', color: 'bg-amber-100 text-amber-900 border-amber-200' },
  { name: 'Mathematics', emoji: '📐', color: 'bg-indigo-100 text-indigo-900 border-indigo-200' },
  { name: 'English', emoji: '📖', color: 'bg-rose-100 text-rose-900 border-rose-200' },
  { name: 'Geography', emoji: '🌍', color: 'bg-teal-100 text-teal-900 border-teal-200' },
  { name: 'Nigeria', emoji: '🇳🇬', color: 'bg-green-100 text-green-900 border-green-200' },
  { name: 'Phonics', emoji: '🔤', color: 'bg-purple-100 text-purple-900 border-purple-200' },
  { name: 'Numeracy', emoji: '🔢', color: 'bg-orange-100 text-orange-900 border-orange-200' },
  { name: 'Everyday Knowledge', emoji: '💡', color: 'bg-yellow-100 text-yellow-900 border-yellow-200' },
];

export const SEED_ASK_ANSWERS: AskAnswerItem[] = [
  {
    id: 'qa-sky-blue',
    question: 'Why is the sky blue?',
    answer:
      'Sunlight looks white, but it is actually made of all the colours of the rainbow mixed together! When sunlight hits Earth’s air, tiny air gases scatter blue light in every direction much more than red light — so when we look up, we see a bright blue sky.',
    funFact: 'At sunset, light travels through more air, which lets warm orange and red colours shine across the sky!',
    category: 'Science',
    ageBands: ['3-5', '6-8', '9-10'],
    curriculum: 'both',
    emoji: '🌤️',
  },
  {
    id: 'qa-rain',
    question: 'Why do we have rain?',
    answer:
      'The sun warms up water in oceans, rivers, and lakes so it rises into the sky as invisible water vapour. High up where it is cool, the vapour turns into tiny droplets that join together to form clouds. When the droplets grow too heavy to float, they fall back down as refreshing rain!',
    funFact: 'This endless journey of water going up and coming down is called the Water Cycle!',
    category: 'Nature',
    ageBands: ['3-5', '6-8', '9-10'],
    curriculum: 'both',
    emoji: '🌧️',
  },
  {
    id: 'qa-plants-grow',
    question: 'How do plants grow?',
    answer:
      'A tiny seed wakes up when it gets water and warmth in the soil. First it sends roots down to drink water and hold tight, then a little green shoot stretches upward toward the sun. Its leaves use sunlight, air, and water to make food so the plant grows taller and stronger!',
    funFact: 'A giant baobab tree can live for over 1,000 years and store thousands of litres of water inside its trunk!',
    category: 'Nature',
    ageBands: ['3-5', '6-8', '9-10'],
    curriculum: 'both',
    emoji: '🌱',
  },
  {
    id: 'qa-rainbow',
    question: 'What makes a rainbow?',
    answer:
      'A rainbow appears when sunshine shines through millions of tiny raindrops floating in the air. Each raindrop acts like a mini crystal prism that bends the sunlight and splits it into seven glowing colours: Red, Orange, Yellow, Green, Blue, Indigo, and Violet!',
    funFact: 'You can remember the 7 rainbow colours with the friendly name ROY G. BIV!',
    category: 'Science',
    ageBands: ['3-5', '6-8', '9-10'],
    curriculum: 'both',
    emoji: '🌈',
  },
  {
    id: 'qa-brush-teeth',
    question: 'Why do we brush our teeth?',
    answer:
      'After we eat, tiny bits of food and invisible germs called plaque stick to our teeth. Brushing gently every morning and every night with fluoride toothpaste washes plaque away so our teeth stay strong, clean, cavity-free, and ready for big smiles!',
    funFact: 'Dentists recommend brushing for two full minutes — about the time it takes to hum "Twinkle, Twinkle, Little Star" twice!',
    category: 'Everyday Knowledge',
    ageBands: ['3-5', '6-8', '9-10'],
    curriculum: 'both',
    emoji: '🪥',
  },
  {
    id: 'qa-biggest-planet',
    question: 'What is the biggest planet?',
    answer:
      'Jupiter is the biggest planet in our Solar System! It is a giant ball of swirling clouds and gas — so huge that more than 1,300 planet Earths could fit inside it.',
    funFact: 'Jupiter has a famous swirling storm called the Great Red Spot that has been spinning for hundreds of years!',
    category: 'Science',
    ageBands: ['6-8', '9-10'],
    curriculum: 'both',
    emoji: '🪐',
  },
  {
    id: 'qa-nigeria-states',
    question: 'How many states are in Nigeria?',
    answer:
      'Nigeria has 36 states, plus the Federal Capital Territory (FCT) where the capital city, Abuja, is located. These states are grouped into six geopolitical zones across the north, middle, and south of the country.',
    funFact: 'Nigeria is home to over 250 ethnic groups and more than 500 rich local languages!',
    category: 'Nigeria',
    ageBands: ['6-8', '9-10'],
    curriculum: 'nigerian',
    emoji: '🇳🇬',
  },
  {
    id: 'qa-nigeria-flag',
    question: 'What do the colours on the Nigerian flag mean?',
    answer:
      'The Nigerian flag has two green bands and one white band in the middle. Green represents Nigeria’s rich forests, farms, and natural wealth, while white represents peace and unity among all people.',
    funFact: 'The flag was designed in 1959 by a 23-year-old student named Michael Taiwo Akinkunmi!',
    category: 'Nigeria',
    ageBands: ['3-5', '6-8', '9-10'],
    curriculum: 'nigerian',
    emoji: '🏳️‍🌈',
  },
  {
    id: 'qa-animals-giraffe',
    question: 'Why do giraffes have such long necks?',
    answer:
      'Giraffes’ long necks help them reach tender, juicy leaves high up in acacia trees that other savanna animals cannot reach. Their height also helps them spot danger from far away!',
    funFact: 'Even though a giraffe’s neck is super long, it has only 7 neck bones — the exact same number as a human!',
    category: 'Animals',
    ageBands: ['3-5', '6-8'],
    curriculum: 'both',
    emoji: '🦒',
  },
  {
    id: 'qa-animals-bees',
    question: 'How do honeybees make honey?',
    answer:
      'Honeybees sip sweet nectar from colourful flowers using their straw-like tongues and carry it back to the hive. Inside the hive, bees fan the nectar with their wings until extra water dries away, turning it into thick, golden honey!',
    funFact: 'Bees also help flowers and fruit trees grow by carrying pollen from bloom to bloom!',
    category: 'Animals',
    ageBands: ['3-5', '6-8', '9-10'],
    curriculum: 'both',
    emoji: '🐝',
  },
  {
    id: 'qa-math-zero',
    question: 'Why is the number zero (0) so important in Maths?',
    answer:
      'Zero means "none" on its own, yet it is a superpower placeholder! Putting a zero after 1 turns it into 10, and putting two zeroes turns it into 100. Without zero, we could not easily write big numbers or measure temperatures.',
    funFact: 'Any number multiplied by zero always equals zero, and any number plus zero stays exactly the same!',
    category: 'Mathematics',
    ageBands: ['6-8', '9-10'],
    curriculum: 'both',
    emoji: '0️⃣',
  },
  {
    id: 'qa-numeracy-bonds',
    question: 'What are number bonds in Numeracy?',
    answer:
      'Number bonds are friendly pairs of numbers that join together to make a target number — like 6 + 4 = 10 or 3 + 2 = 5. Knowing your number bonds helps you add and subtract in your head super quickly!',
    funFact: 'Try holding up 10 fingers, tucking 3 down, and counting the 7 left up: 3 + 7 = 10!',
    category: 'Numeracy',
    ageBands: ['3-5', '6-8'],
    curriculum: 'both',
    emoji: '🖐️',
  },
  {
    id: 'qa-phonics-vowels',
    question: 'What are the five vowels in Phonics?',
    answer:
      'The five special vowel letters are A, E, I, O, and U! Almost every English word needs at least one vowel sound to hold its syllables together — like c-a-t, b-e-d, p-i-g, d-o-g, and s-u-n.',
    funFact: 'Sometimes the letter Y helps out as a vowel too, like in the words "sky" and "happy"!',
    category: 'Phonics',
    ageBands: ['3-5', '6-8'],
    curriculum: 'both',
    emoji: '🔤',
  },
  {
    id: 'qa-english-simile',
    question: 'What is the difference between a simile and a metaphor?',
    answer:
      'Both compare two things to make writing colourful! A simile uses the words "like" or "as" (for example, "brave as a lion"). A metaphor says one thing IS another ("Her smile was warm sunshine").',
    funFact: 'Using similes and metaphors in creative writing helps readers picture your story like a movie!',
    category: 'English',
    ageBands: ['6-8', '9-10'],
    curriculum: 'both',
    emoji: '✍️',
  },
  {
    id: 'qa-geography-continents',
    question: 'How many continents are there on Earth?',
    answer:
      'There are seven continents on Earth: Africa, Antarctica, Asia, Europe, North America, South America, and Oceania (Australia). Africa is the second-largest continent and has 54 wonderful countries!',
    funFact: 'Asia is the largest continent by both land size and population, while Antarctica is the coldest!',
    category: 'Geography',
    ageBands: ['6-8', '9-10'],
    curriculum: 'both',
    emoji: '🗺️',
  },
];
