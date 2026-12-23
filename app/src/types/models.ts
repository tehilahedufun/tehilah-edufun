export type AgeBand = '3-5' | '6-8' | '9-10';

export type Curriculum = 'nigerian' | 'british' | 'both';

export type Difficulty = 'beginner' | 'developing' | 'confident' | 'challenge';

export type PublicationStatus = 'draft' | 'published' | 'archived';

export type ContentType =
  | 'lesson'
  | 'quiz'
  | 'true_false'
  | 'unscramble'
  | 'matching'
  | 'riddle'
  | 'joke'
  | 'story'
  | 'audio'
  | 'tracing'
  | 'fill_gap'
  | 'odd_one_out'
  | 'pattern'
  | 'sorting'
  | 'spelling'
  | 'number_game'
  | 'letter_recognition'
  | 'memory'
  | 'gk_challenge'
  | 'speed_math'
  | 'common_entrance'
  | 'topic_collection';

export type AskCategory =
  | 'Science'
  | 'Nature'
  | 'Animals'
  | 'Mathematics'
  | 'English'
  | 'Geography'
  | 'Nigeria'
  | 'Phonics'
  | 'Numeracy'
  | 'Everyday Knowledge';

export type StoryCategory =
  | 'Educational'
  | 'Moral'
  | 'African & Nigerian'
  | 'Animal'
  | 'Adventure'
  | 'Bedtime'
  | 'Friendship & Kindness';

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  visual?: string;
  hint?: string;
}

export interface LessonSlide {
  heading: string;
  body: string;
  visualEmoji?: string;
  phonicsSound?: string;
  jollyStory?: string;
  example?: string;
}

export interface UnscrambleItem {
  word: string;
  clue: string;
  emoji: string;
}

export interface MatchingPair {
  id: string;
  left: string;
  right: string;
  emoji?: string;
}

export interface FillGapItem {
  sentence: string; // Use ___ for the blank
  options: string[];
  answer: string;
  explanation: string;
}

export interface OddOneOutItem {
  items: { label: string; emoji: string }[];
  oddIndex: number;
  reason: string;
}

export interface PatternItem {
  sequence: string[];
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface SortingItem {
  label: string;
  emoji: string;
  bucket: string;
}

export interface StoryData {
  category: StoryCategory;
  authorNote: string;
  moral: string;
  coverEmoji: string;
  paragraphs: string[];
  comprehension: QuizQuestion[];
}

export interface MelodyNote {
  freq: number; // Hz (0 for rest)
  duration: number; // seconds
}

export interface AudioTrackData {
  category: 'Nursery Rhyme' | 'Educational Song' | 'Alphabet Song' | 'Counting Song' | 'Phonics Song' | 'Bedtime Lullaby';
  bpm: number;
  isBedtime: boolean;
  lyrics: string[];
  melody?: MelodyNote[];
  audioUrl?: string;
}

export interface TracingSpec {
  category: 'uppercase' | 'lowercase' | 'cursive' | 'numbers' | 'shapes' | 'words';
  target: string;
  displayLabel: string;
  strokeHint: string;
}

export interface LearningItem {
  id: string;
  title: string;
  subtitle?: string;
  emoji: string;
  type: ContentType;
  curriculum: Curriculum;
  ageBands: AgeBand[];
  classLevels: string[]; // e.g., ["Nursery 1", "Reception"] or ["Primary 5", "Year 5"]
  term?: 'Term 1' | 'Term 2' | 'Term 3' | 'All Terms';
  subject: string;
  topic: string;
  subtopic?: string;
  difficulty: Difficulty;
  learningObjective: string;
  instructions: string;
  tags: string[];
  status: PublicationStatus;
  imageUrl?: string;
  altText?: string;
  audioUrl?: string;
  videoUrl?: string;
  transcript?: string;
  rightsNote?: string;
  updatedAt: string;
  // Type-specific structured payloads
  lessonSlides?: LessonSlide[];
  questions?: QuizQuestion[];
  unscrambleItems?: UnscrambleItem[];
  matchingPairs?: MatchingPair[];
  fillGapItems?: FillGapItem[];
  oddOneOutItems?: OddOneOutItem[];
  patternItems?: PatternItem[];
  sortingBuckets?: [string, string];
  sortingItems?: SortingItem[];
  riddles?: { question: string; hint: string; answer: string; emoji: string }[];
  jokes?: { setup: string; punchline: string; emoji: string }[];
  story?: StoryData;
  audioTrack?: AudioTrackData;
  tracingSpec?: TracingSpec;
  spellingWords?: { word: string; clue: string; emoji: string }[];
  examDurationMinutes?: number;
}

export interface AskAnswerItem {
  id: string;
  question: string;
  answer: string;
  funFact: string;
  category: AskCategory;
  ageBands: AgeBand[];
  curriculum: Curriculum;
  emoji: string;
}

export interface ChildProfile {
  id: string;
  parentId: string;
  nickname: string;
  avatarEmoji: string;
  ageBand: AgeBand;
  curriculum: Curriculum;
  classLevel: string;
  stars: number;
  unlockedBadgeIds: string[];
  createdAt: string;
}

export interface ActivityRecord {
  id: string;
  childId: string;
  contentId: string;
  contentTitle: string;
  contentType: ContentType;
  subject: string;
  topic: string;
  score: number;
  maxScore: number;
  starsEarned: number;
  completedAt: string;
}

export interface ParentAccount {
  id: string;
  email: string;
  displayName: string;
  role: 'parent' | 'owner';
  subscriptionStatus: 'active' | 'trial' | 'inactive';
  planCurrency: 'NGN' | 'USD';
  createdAt: string;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  emoji: string;
  requirementText: string;
  check: (stars: number, records: ActivityRecord[]) => boolean;
}

export interface AuditLogEntry {
  id: string;
  action: 'create' | 'update' | 'publish' | 'unpublish' | 'archive' | 'delete' | 'import';
  itemTitle: string;
  timestamp: string;
  actor: string;
}

export type AppView =
  | 'welcome'
  | 'parent_auth'
  | 'parent_dashboard'
  | 'child_home'
  | 'learning_world'
  | 'play_zone'
  | 'ask_answer'
  | 'story_corner'
  | 'trace_write'
  | 'music_lullabies'
  | 'rewards'
  | 'pricing'
  | 'teacher_studio';
