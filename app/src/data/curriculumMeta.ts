import type { AgeBand, BadgeDefinition, Curriculum } from '../types/models';

export const AGE_BAND_INFO: Record<
  AgeBand,
  {
    name: string;
    ages: string;
    emoji: string;
    tagline: string;
    description: string;
    accentBg: string;
    accentBorder: string;
    accentText: string;
    badgeColor: string;
    playtimeRewardName: string;
    playtimeRewardDesc: string;
    nigerianClasses: string[];
    britishYears: string[];
  }
> = {
  '3-5': {
    name: 'Little Explorers',
    ages: 'Ages 3–5',
    emoji: '🌱',
    tagline: 'Play, sing, trace and discover!',
    description:
      'Jolly Phonics storylines, CVC vowels (a, e, i, o, u), counting 1–20+, shapes, colours, rhymes, U.T.W, P.S.H.E, and CRS.',
    accentBg: 'bg-amber-50',
    accentBorder: 'border-amber-300',
    accentText: 'text-amber-900',
    badgeColor: 'bg-amber-400 text-amber-950',
    playtimeRewardName: 'Creative Art & Guessing Playtime',
    playtimeRewardDesc: 'Draw, colour templates, scribble with stamps, or play the Picture Guessing Game!',
    nigerianClasses: ['Nursery 1', 'Nursery 2'],
    britishYears: ['EYFS', 'Reception'],
  },
  '6-8': {
    name: 'Bright Sparks',
    ages: 'Ages 6–8',
    emoji: '⚡',
    tagline: 'Read, solve, imagine and shine!',
    description:
      'English grammar & comprehension, multiplication & fractions, basic science, social studies, CRK, creative writing, and word games.',
    accentBg: 'bg-teal-50',
    accentBorder: 'border-teal-300',
    accentText: 'text-teal-900',
    badgeColor: 'bg-teal-500 text-white',
    playtimeRewardName: 'Turbo Racer & TEE Dress-Up Playtime',
    playtimeRewardDesc: 'Hit the Star Speedway in Car Racing or style TEE in the Dress-Up Studio!',
    nigerianClasses: ['Primary 1', 'Primary 2', 'Primary 3'],
    britishYears: ['Year 1', 'Year 2', 'Year 3'],
  },
  '9-10': {
    name: 'Young Achievers',
    ages: 'Ages 9–10',
    emoji: '🚀',
    tagline: 'Master big ideas & ace Common Entrance!',
    description:
      'Upper-primary English & maths (decimals, percentages, word problems), Nigerian & British GK, logic, CRK, and Junior Secondary Common Entrance Mock Exams.',
    accentBg: 'bg-indigo-50',
    accentBorder: 'border-indigo-300',
    accentText: 'text-indigo-950',
    badgeColor: 'bg-indigo-600 text-white',
    playtimeRewardName: 'Chess & Word Tiles Playtime',
    playtimeRewardDesc: 'Play a live Mini Chess match or build high-scoring words on the Scrabble-style tile board!',
    nigerianClasses: ['Primary 4', 'Primary 5', 'Primary 6'],
    britishYears: ['Year 4', 'Year 5', 'Year 6'],
  },
};

export const NIGERIAN_CLASSES = [
  'Nursery 1',
  'Nursery 2',
  'Primary 1',
  'Primary 2',
  'Primary 3',
  'Primary 4',
  'Primary 5',
  'Primary 6',
] as const;

export const BRITISH_YEARS = [
  'EYFS',
  'Reception',
  'Year 1',
  'Year 2',
  'Year 3',
  'Year 4',
  'Year 5',
  'Year 6',
] as const;

export const ALL_SUBJECTS = [
  'Phonics & Literacy',
  'English Language',
  'Mathematics',
  'Basic Science',
  'Social Studies',
  'Christian Religious Studies (CRK)',
  'General Knowledge',
  'U.T.W & P.S.H.E',
  'Creative Writing',
  'Logical Reasoning',
  'Common Entrance Prep',
  'Music & Rhymes',
  'Handwriting & Tracing',
] as const;

export const CURRICULUM_LABELS: Record<Curriculum, string> = {
  nigerian: '🇳🇬 Nigerian Curriculum',
  british: '🇬🇧 British Curriculum',
  both: '🌍 Nigerian & British',
};

export const CHILD_AVATARS = ['🦁', '🦒', '🦋', '🚀', '🌟', '🦉', '🐼', '🎨', '⚽', '📚'];

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'first-star',
    title: 'First Adventure Star',
    description: 'Completed your very first Tehilah EduFun activity!',
    emoji: '⭐',
    requirementText: 'Complete 1 activity',
    check: (_stars, records) => records.length >= 1,
  },
  {
    id: 'phonics-explorer',
    title: 'Word & Sound Explorer',
    description: 'Completed a Literacy, English, or Phonics challenge.',
    emoji: '🔤',
    requirementText: 'Finish 1 English/Phonics activity',
    check: (_stars, records) =>
      records.some((r) => /phonics|english|story|writing/i.test(r.subject)),
  },
  {
    id: 'math-whiz',
    title: 'Number Champion',
    description: 'Solved a Mathematics or Number challenge!',
    emoji: '🧮',
    requirementText: 'Finish 1 Maths activity',
    check: (_stars, records) => records.some((r) => /math|numeracy/i.test(r.subject)),
  },
  {
    id: 'ten-stars',
    title: 'Shining Star Collector',
    description: 'Earned 10 or more learning stars with TEE!',
    emoji: '🌟',
    requirementText: 'Earn 10 stars',
    check: (stars) => stars >= 10,
  },
  {
    id: 'super-scholar',
    title: 'Curious Scholar',
    description: 'Completed 5 different learning activities!',
    emoji: '🏆',
    requirementText: 'Complete 5 activities',
    check: (_stars, records) => records.length >= 5,
  },
  {
    id: 'exam-ready',
    title: 'Common Entrance Ready',
    description: 'Completed a Junior Secondary Common Entrance Mock Exam!',
    emoji: '🎓',
    requirementText: 'Finish a Common Entrance Mock',
    check: (_stars, records) => records.some((r) => r.contentType === 'common_entrance'),
  },
];

export const POSITIVE_FEEDBACK = {
  correct: [
    'Great job! You got it!',
    'Wonderful work! TEE is cheering for you!',
    'Brilliant thinking! +1 star!',
    'Awesome! You are learning so fast!',
    'Superstar answer!',
  ],
  encourage: [
    'Wonderful try! Let’s learn together!',
    'You’re getting better every time!',
    'Nice try! Have a peek at the helpful tip!',
    'You’re learning! Let’s try the next one!',
    'Keep going — mistakes help our brains grow!',
  ],
};
