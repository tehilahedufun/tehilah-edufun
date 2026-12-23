import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock, Lightbulb, RefreshCw, Search, Smile, Sparkles, Trophy } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { POSITIVE_FEEDBACK } from '../../data/curriculumMeta';
import type { AgeBand, ContentType, LearningItem } from '../../types/models';
import { filterLearningContent } from '../../utils/contentFilter';
import { SpeakButton } from '../common/SpeakButton';
import { TeeMascot } from '../common/TeeMascot';

const PLAYZONE_TYPES: ContentType[] = [
  'quiz',
  'unscramble',
  'matching',
  'number_game',
  'letter_recognition',
  'spelling',
  'fill_gap',
  'riddle',
  'joke',
  'memory',
  'odd_one_out',
  'true_false',
  'pattern',
  'sorting',
  'gk_challenge',
  'speed_math',
];

export const PlayZoneView: React.FC = () => {
  const { activeChild, publishedItems, recordActivityCompletion, stopSpeech } = useApp();
  const [ageFilter, setAgeFilter] = useState<AgeBand | 'all'>('all');
  const [search, setSearch] = useState('');
  const [activeGame, setActiveGame] = useState<LearningItem | null>(null);

  const games = useMemo(() => {
    const base = publishedItems.filter((item) => PLAYZONE_TYPES.includes(item.type));
    return filterLearningContent(base, {
      ageBand: ageFilter,
      search,
      publishedOnly: true,
    });
  }, [publishedItems, ageFilter, search]);

  const handleComplete = (game: LearningItem, score: number, maxScore: number) => {
    recordActivityCompletion({
      contentId: game.id,
      contentTitle: game.title,
      contentType: game.type,
      subject: game.subject,
      topic: game.topic,
      score,
      maxScore,
      starsEarned: Math.max(1, score),
    });
  };

  if (activeGame) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-5 animate-pop-in">
        <button
          type="button"
          onClick={() => {
            stopSpeech();
            setActiveGame(null);
          }}
          className="inline-flex items-center gap-2 text-sm font-extrabold text-slate-700 hover:text-slate-950 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Play Zone (All 16 Games)
        </button>

        <PlayZoneGameRunner
          game={activeGame}
          onComplete={(score, maxScore) => handleComplete(activeGame, score, maxScore)}
          onExit={() => {
            stopSpeech();
            setActiveGame(null);
          }}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8 space-y-6 animate-pop-in">
      <div className="rounded-3xl bg-gradient-to-r from-teal-50 via-emerald-50 to-amber-50 border-2 border-teal-200 p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <span className="px-3 py-1 rounded-full bg-teal-600 text-white text-xs font-extrabold">
            🎮 16 Interactive Educational Games
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 mt-2">
            Play Zone Adventure Park
          </h1>
          <p className="text-slate-700 font-semibold mt-1">
            Quizzes, word unscrambling, picture matching, numbers, spelling, riddles, jokes, memory, sorting, and lightning maths!
          </p>
        </div>
        <TeeMascot
          mood="welcome"
          size="sm"
          message={`Pick any game, ${activeChild?.nickname || 'explorer'}! Every game has real interactions, read-aloud, and star rewards!`}
          className="lg:max-w-md"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border-2 border-[#F1E7D5] rounded-2xl p-3">
        <div className="flex flex-wrap gap-2">
          {(['all', '3-5', '6-8', '9-10'] as const).map((band) => (
            <button
              key={band}
              type="button"
              onClick={() => setAgeFilter(band)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer transition ${
                ageFilter === band
                  ? 'bg-[#FF6B4A] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-amber-50'
              }`}
            >
              {band === 'all'
                ? '🌈 All Ages'
                : band === '3-5'
                  ? '🌱 Ages 3–5'
                  : band === '6-8'
                    ? '⚡ Ages 6–8'
                    : '🚀 Ages 9–10'}
            </button>
          ))}
        </div>

        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Play Zone games..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border-2 border-slate-200 text-sm font-semibold"
          />
        </div>
      </div>

      {/* Game Cards Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {games.map((game) => (
          <div key={game.id} className="card-storybook rounded-3xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-4xl">{game.emoji}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-extrabold">
                  {game.ageBands.join(', ')} yrs
                </span>
              </div>
              <h2 className="font-display text-lg font-bold text-slate-900 leading-snug">{game.title}</h2>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">{game.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveGame(game)}
              className="btn-playful w-full rounded-2xl bg-teal-600 hover:bg-teal-700 text-white py-2.5 text-sm font-extrabold cursor-pointer"
            >
              ▶ Play Now
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * GAME ENGINE DISPATCHER FOR ALL 16 PLAY ZONE TYPES (Also reused by Teacher Studio Preview!)
 * ========================================================================== */
export const PlayZoneGameRunner: React.FC<{
  game: LearningItem;
  onComplete: (score: number, maxScore: number) => void;
  onExit: () => void;
}> = ({ game, onComplete, onExit }) => {
  switch (game.type) {
    case 'quiz':
    case 'true_false':
    case 'gk_challenge':
    case 'common_entrance':
      return <QuizRunner game={game} onComplete={onComplete} onExit={onExit} />;
    case 'unscramble':
      return <UnscrambleRunner game={game} onComplete={onComplete} onExit={onExit} />;
    case 'matching':
      return <MatchingRunner game={game} onComplete={onComplete} onExit={onExit} />;
    case 'number_game':
      return <NumberSubitizingRunner game={game} onComplete={onComplete} onExit={onExit} />;
    case 'letter_recognition':
      return <LetterRecognitionRunner game={game} onComplete={onComplete} onExit={onExit} />;
    case 'spelling':
      return <SpellingRunner game={game} onComplete={onComplete} onExit={onExit} />;
    case 'fill_gap':
      return <FillGapRunner game={game} onComplete={onComplete} onExit={onExit} />;
    case 'riddle':
      return <RiddlesRunner game={game} onComplete={onComplete} onExit={onExit} />;
    case 'joke':
      return <JokesRunner game={game} onComplete={onComplete} onExit={onExit} />;
    case 'memory':
      return <MemoryRunner game={game} onComplete={onComplete} onExit={onExit} />;
    case 'odd_one_out':
      return <OddOneOutRunner game={game} onComplete={onComplete} onExit={onExit} />;
    case 'pattern':
      return <PatternRunner game={game} onComplete={onComplete} onExit={onExit} />;
    case 'sorting':
      return <SortingRunner game={game} onComplete={onComplete} onExit={onExit} />;
    case 'speed_math':
      return <SpeedMathRunner game={game} onComplete={onComplete} onExit={onExit} />;
    default:
      return <QuizRunner game={game} onComplete={onComplete} onExit={onExit} />;
  }
};

/* ---------- Shared Finish Banner ---------- */
const GameFinishedCard: React.FC<{
  score: number;
  total: number;
  onReplay: () => void;
  onExit: () => void;
}> = ({ score, total, onReplay, onExit }) => (
  <div className="card-storybook rounded-3xl p-8 text-center space-y-5 animate-pop-in">
    <Trophy className="w-16 h-16 text-amber-500 mx-auto" />
    <h2 className="font-display text-3xl font-bold text-slate-900">
      Brilliant Effort! You Scored {score} / {total}!
    </h2>
    <TeeMascot
      mood="celebrate"
      size="sm"
      message={`You earned +${Math.max(1, score)} learning star${score === 1 ? '' : 's'}! Ready for another adventure?`}
      className="max-w-lg mx-auto text-left"
    />
    <div className="flex flex-wrap justify-center gap-3 pt-2">
      <button
        type="button"
        onClick={onReplay}
        className="btn-playful rounded-2xl bg-[#FF6B4A] text-white px-6 py-3 font-extrabold cursor-pointer"
      >
        <RefreshCw className="w-4 h-4 inline mr-1.5" /> Play Again
      </button>
      <button
        type="button"
        onClick={onExit}
        className="rounded-2xl bg-slate-100 text-slate-800 px-6 py-3 font-bold cursor-pointer"
      >
        Choose Another Game
      </button>
    </div>
  </div>
);

/* ---------- 1, 12, 15. Multiple Choice / True-False / GK Quiz ---------- */
const QuizRunner: React.FC<{
  game: LearningItem;
  onComplete: (s: number, m: number) => void;
  onExit: () => void;
}> = ({ game, onComplete, onExit }) => {
  const qs = game.questions ?? [];
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const reset = () => {
    setIdx(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  };

  if (qs.length === 0) {
    return <div className="card-storybook rounded-3xl p-6">No questions added to this activity yet.</div>;
  }
  if (done) return <GameFinishedCard score={score} total={qs.length} onReplay={reset} onExit={onExit} />;

  const q = qs[idx];
  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    if (i === q.correctIndex) setScore((s) => s + 1);
  };

  const next = () => {
    if (idx + 1 < qs.length) {
      setIdx((i) => i + 1);
      setPicked(null);
    } else {
      setDone(true);
      onComplete(score, qs.length);
    }
  };

  return (
    <div className="card-storybook rounded-3xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase text-teal-700">
            Question {idx + 1} of {qs.length}
          </span>
          <h1 className="font-display text-2xl font-bold">
            {game.emoji} {game.title}
          </h1>
        </div>
        <SpeakButton text={`${q.prompt}. ${q.options.join(', ')}`} label="Read Aloud" />
      </div>

      {q.visual && <div className="text-5xl text-center">{q.visual}</div>}
      <h2 className="font-display text-2xl sm:text-3xl font-bold text-center text-slate-900">{q.prompt}</h2>

      <div className="grid sm:grid-cols-2 gap-4">
        {q.options.map((opt, i) => {
          let cls = 'bg-[#FFFBF2] border-amber-200 hover:border-[#FF6B4A]';
          if (picked !== null) {
            if (i === q.correctIndex) cls = 'bg-emerald-100 border-emerald-500 text-emerald-950';
            else if (i === picked) cls = 'bg-orange-100 border-orange-400 text-orange-950';
            else cls = 'bg-slate-50 border-slate-200 text-slate-400';
          }
          return (
            <button
              key={`${q.id}-${i}`}
              type="button"
              disabled={picked !== null}
              onClick={() => choose(i)}
              className={`btn-playful rounded-2xl border-2 p-5 text-lg font-extrabold cursor-pointer ${cls}`}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <div className="space-y-4 animate-pop-in">
          <TeeMascot
            mood={picked === q.correctIndex ? 'celebrate' : 'encourage'}
            size="sm"
            message={`${
              picked === q.correctIndex
                ? POSITIVE_FEEDBACK.correct[idx % POSITIVE_FEEDBACK.correct.length]
                : POSITIVE_FEEDBACK.encourage[idx % POSITIVE_FEEDBACK.encourage.length]
            } ${q.explanation}`}
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={next}
              className="btn-playful rounded-2xl bg-teal-600 text-white px-6 py-3 font-extrabold cursor-pointer"
            >
              {idx + 1 < qs.length ? 'Next Question →' : 'Finish Game! 🎉'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------- 2. Word Unscramble ---------- */
function scrambleWord(word: string): string[] {
  const letters = word.toUpperCase().split('');
  const copy = [...letters];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = (i * 7 + 3) % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  if (copy.join('') === word.toUpperCase()) copy.reverse();
  return copy;
}

const UnscrambleRunner: React.FC<{
  game: LearningItem;
  onComplete: (s: number, m: number) => void;
  onExit: () => void;
}> = ({ game, onComplete, onExit }) => {
  const items = game.unscrambleItems ?? [{ word: 'MANGO', clue: 'A sweet golden fruit', emoji: '🥭' }];
  const [idx, setIdx] = useState(0);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<'playing' | 'right' | 'wrong'>('playing');
  const [done, setDone] = useState(false);

  const current = items[idx];
  const scrambled = useMemo(() => scrambleWord(current.word), [current.word]);
  const built = pickedIndices.map((i) => scrambled[i]).join('');

  const handleCheck = () => {
    if (built === current.word.toUpperCase()) {
      setScore((s) => s + 1);
      setStatus('right');
    } else {
      setStatus('wrong');
    }
  };

  const next = () => {
    if (idx + 1 < items.length) {
      setIdx((i) => i + 1);
      setPickedIndices([]);
      setStatus('playing');
    } else {
      setDone(true);
      onComplete(score, items.length);
    }
  };

  if (done) {
    return (
      <GameFinishedCard
        score={score}
        total={items.length}
        onReplay={() => {
          setIdx(0);
          setPickedIndices([]);
          setScore(0);
          setStatus('playing');
          setDone(false);
        }}
        onExit={onExit}
      />
    );
  }

  return (
    <div className="card-storybook rounded-3xl p-6 sm:p-8 space-y-6 text-center">
      <div className="flex items-center justify-between">
        <span className="text-xs font-extrabold uppercase text-teal-700">
          Word {idx + 1} of {items.length}
        </span>
        <SpeakButton text={`Clue: ${current.clue}`} label="Hear Clue" />
      </div>

      <div className="text-6xl">{current.emoji}</div>
      <p className="text-lg font-bold text-slate-700">Clue: {current.clue}</p>

      {/* Answer Slots */}
      <div className="flex justify-center gap-2 flex-wrap">
        {current.word.split('').map((_, slot) => {
          const tileIdx = pickedIndices[slot];
          return (
            <button
              key={slot}
              type="button"
              onClick={() => tileIdx !== undefined && setPickedIndices((p) => p.filter((x) => x !== tileIdx))}
              className={`w-12 h-14 sm:w-14 sm:h-16 rounded-2xl border-2 font-display text-2xl font-bold cursor-pointer ${
                tileIdx !== undefined
                  ? 'bg-teal-100 border-teal-500 text-teal-950'
                  : 'bg-slate-50 border-dashed border-slate-300 text-slate-400'
              }`}
            >
              {tileIdx !== undefined ? scrambled[tileIdx] : ''}
            </button>
          );
        })}
      </div>

      {/* Scrambled Tiles */}
      <div className="flex justify-center gap-2.5 flex-wrap">
        {scrambled.map((letter, i) => (
          <button
            key={`${letter}-${i}`}
            type="button"
            disabled={pickedIndices.includes(i) || status === 'right'}
            onClick={() => setPickedIndices((p) => [...p, i])}
            className="btn-playful w-13 h-14 rounded-2xl bg-amber-100 border-2 border-amber-400 font-display text-2xl font-bold text-amber-950 disabled:opacity-25 cursor-pointer"
          >
            {letter}
          </button>
        ))}
      </div>

      <div className="flex justify-center gap-3">
        {status !== 'right' && (
          <>
            <button
              type="button"
              disabled={built.length !== current.word.length}
              onClick={handleCheck}
              className="btn-playful rounded-2xl bg-[#FF6B4A] text-white px-6 py-3 font-extrabold disabled:opacity-40 cursor-pointer"
            >
              Check Word
            </button>
            <button
              type="button"
              onClick={() => {
                setPickedIndices([]);
                setStatus('playing');
              }}
              className="rounded-2xl bg-slate-100 text-slate-700 px-5 py-3 font-bold cursor-pointer"
            >
              Clear
            </button>
          </>
        )}
        {status === 'right' && (
          <button
            type="button"
            onClick={next}
            className="btn-playful rounded-2xl bg-teal-600 text-white px-6 py-3 font-extrabold cursor-pointer"
          >
            {idx + 1 < items.length ? 'Next Word →' : 'Finish! 🎉'}
          </button>
        )}
      </div>

      {status === 'right' && (
        <p className="text-emerald-700 font-extrabold text-lg">🎉 Yes! You unscrambled {current.word}!</p>
      )}
      {status === 'wrong' && (
        <p className="text-orange-700 font-extrabold text-base">
          💛 Almost! Tap the letters in the boxes to rearrange and try again!
        </p>
      )}
    </div>
  );
};

/* ---------- 3. Picture-to-Word Matching ---------- */
const MatchingRunner: React.FC<{
  game: LearningItem;
  onComplete: (s: number, m: number) => void;
  onExit: () => void;
}> = ({ game, onComplete, onExit }) => {
  const pairs = game.matchingPairs ?? [];
  const shuffledRight = useMemo(() => [...pairs].reverse(), [pairs]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('Tap a picture on the left, then tap its matching word on the right!');

  const handleRightTap = (id: string) => {
    if (!selectedLeft || matchedIds.includes(id)) return;
    if (selectedLeft === id) {
      const nextMatched = [...matchedIds, id];
      setMatchedIds(nextMatched);
      setSelectedLeft(null);
      setFeedback('🌟 Awesome match!');
      if (nextMatched.length === pairs.length) {
        onComplete(pairs.length, pairs.length);
      }
    } else {
      setFeedback('💛 Nice try! Look closely at the picture and try another word!');
      setSelectedLeft(null);
    }
  };

  if (matchedIds.length === pairs.length && pairs.length > 0) {
    return (
      <GameFinishedCard
        score={pairs.length}
        total={pairs.length}
        onReplay={() => {
          setMatchedIds([]);
          setSelectedLeft(null);
          setFeedback('Tap a picture on the left, then tap its matching word on the right!');
        }}
        onExit={onExit}
      />
    );
  }

  return (
    <div className="card-storybook rounded-3xl p-6 sm:p-8 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">
          {game.emoji} {game.title}
        </h1>
        <span className="text-sm font-extrabold text-teal-700">
          Matched: {matchedIds.length}/{pairs.length}
        </span>
      </div>
      <p className="text-sm font-bold text-slate-600">{feedback}</p>

      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-3">
          {pairs.map((p) => {
            const matched = matchedIds.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                disabled={matched}
                onClick={() => setSelectedLeft(p.id)}
                className={`btn-playful w-full rounded-2xl border-2 p-4 text-4xl cursor-pointer transition ${
                  matched
                    ? 'bg-emerald-100 border-emerald-400 opacity-60'
                    : selectedLeft === p.id
                      ? 'bg-amber-100 border-[#FF6B4A] ring-2 ring-[#FF6B4A]'
                      : 'bg-white border-amber-200'
                }`}
              >
                {p.left}
              </button>
            );
          })}
        </div>
        <div className="space-y-3">
          {shuffledRight.map((p) => {
            const matched = matchedIds.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                disabled={matched}
                onClick={() => handleRightTap(p.id)}
                className={`btn-playful w-full rounded-2xl border-2 p-5 text-xl font-display font-bold cursor-pointer transition ${
                  matched
                    ? 'bg-emerald-100 border-emerald-400 text-emerald-900 opacity-60'
                    : 'bg-sky-50 border-sky-200 hover:border-teal-500 text-slate-900'
                }`}
              >
                {p.right}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ---------- 4. Number Games (Subitizing & Counting) ---------- */
const NumberSubitizingRunner: React.FC<{
  game: LearningItem;
  onComplete: (s: number, m: number) => void;
  onExit: () => void;
}> = ({ game, onComplete, onExit }) => {
  const rounds = [
    { count: 4, emoji: '🍎', options: [3, 4, 5, 6] },
    { count: 7, emoji: '⭐', options: [5, 6, 7, 8] },
    { count: 9, emoji: '🥭', options: [7, 8, 9, 10] },
    { count: 6, emoji: '🦋', options: [4, 5, 6, 7] },
    { count: 10, emoji: '🎈', options: [8, 9, 10, 11] },
  ];
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [fb, setFb] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <GameFinishedCard
        score={score}
        total={rounds.length}
        onReplay={() => {
          setIdx(0);
          setScore(0);
          setFb(null);
          setDone(false);
        }}
        onExit={onExit}
      />
    );
  }

  const r = rounds[idx];
  const pick = (n: number) => {
    if (fb) return;
    const correct = n === r.count;
    const nextScore = correct ? score + 1 : score;
    if (correct) setScore(nextScore);
    setFb(correct ? `🌟 Yes! There are ${r.count}!` : `💛 Count carefully — there are ${r.count}!`);
    window.setTimeout(() => {
      setFb(null);
      if (idx + 1 < rounds.length) setIdx((i) => i + 1);
      else {
        setDone(true);
        onComplete(nextScore, rounds.length);
      }
    }, 950);
  };

  return (
    <div className="card-storybook rounded-3xl p-6 sm:p-8 text-center space-y-6">
      <div className="flex items-center justify-between">
        <span className="text-xs font-extrabold uppercase text-teal-700">
          Round {idx + 1} of {rounds.length}
        </span>
        <SpeakButton text="How many pictures can you count?" label="Listen" />
      </div>
      <h1 className="font-display text-2xl sm:text-3xl font-bold">{game.emoji} How many do you see?</h1>
      <div className="rounded-3xl bg-amber-50 border-2 border-amber-200 p-6 text-4xl sm:text-5xl tracking-widest leading-relaxed">
        {r.emoji.repeat(r.count)}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {r.options.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => pick(n)}
            className="btn-playful rounded-2xl bg-white border-2 border-teal-300 hover:bg-teal-50 py-5 font-display text-3xl font-bold cursor-pointer"
          >
            {n}
          </button>
        ))}
      </div>
      {fb && <p className="text-xl font-extrabold text-teal-700">{fb}</p>}
    </div>
  );
};

/* ---------- 5. Letter Recognition (Uppercase/Lowercase + Sound) ---------- */
const LETTER_ROUNDS = [
  { upper: 'B', lower: 'b', soundWord: 'Ball ⚽', choices: ['d', 'b', 'p', 'q'] },
  { upper: 'G', lower: 'g', soundWord: 'Giraffe 🦒', choices: ['g', 'c', 'e', 'o'] },
  { upper: 'M', lower: 'm', soundWord: 'Mango 🥭', choices: ['n', 'w', 'm', 'u'] },
  { upper: 'R', lower: 'r', soundWord: 'Rainbow 🌈', choices: ['r', 'k', 't', 'f'] },
  { upper: 'A', lower: 'a', soundWord: 'Apple 🍎', choices: ['e', 'o', 'a', 'u'] },
];

const LetterRecognitionRunner: React.FC<{
  game: LearningItem;
  onComplete: (s: number, m: number) => void;
  onExit: () => void;
}> = ({ onComplete, onExit }) => {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [fb, setFb] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <GameFinishedCard
        score={score}
        total={LETTER_ROUNDS.length}
        onReplay={() => {
          setIdx(0);
          setScore(0);
          setFb(null);
          setDone(false);
        }}
        onExit={onExit}
      />
    );
  }

  const r = LETTER_ROUNDS[idx];
  const pick = (ch: string) => {
    if (fb) return;
    const ok = ch === r.lower;
    const ns = ok ? score + 1 : score;
    if (ok) setScore(ns);
    setFb(ok ? `🎉 Awesome! ${r.upper} matches ${r.lower} for ${r.soundWord}!` : `💛 ${r.upper} matches lowercase "${r.lower}"!`);
    window.setTimeout(() => {
      setFb(null);
      if (idx + 1 < LETTER_ROUNDS.length) setIdx((i) => i + 1);
      else {
        setDone(true);
        onComplete(ns, LETTER_ROUNDS.length);
      }
    }, 1000);
  };

  return (
    <div className="card-storybook rounded-3xl p-6 sm:p-8 text-center space-y-6">
      <div className="flex items-center justify-between">
        <span className="text-xs font-extrabold uppercase text-teal-700">
          Letter {idx + 1} of {LETTER_ROUNDS.length}
        </span>
        <SpeakButton text={`Find the lowercase partner for uppercase ${r.upper}, as in ${r.soundWord}`} label="Hear Letter" />
      </div>
      <h1 className="font-display text-2xl font-bold">Tap the matching lowercase letter!</h1>
      <div className="w-32 h-32 mx-auto rounded-3xl bg-amber-100 border-4 border-amber-400 flex items-center justify-center font-display text-7xl font-bold text-amber-950">
        {r.upper}
      </div>
      <p className="text-base font-bold text-slate-600">Hint: {r.soundWord}</p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {r.choices.map((ch) => (
          <button
            key={ch}
            type="button"
            onClick={() => pick(ch)}
            className="btn-playful rounded-2xl bg-white border-2 border-sky-300 hover:bg-sky-50 py-5 font-display text-4xl font-bold cursor-pointer"
          >
            {ch}
          </button>
        ))}
      </div>
      {fb && <p className="text-lg font-extrabold text-teal-700">{fb}</p>}
    </div>
  );
};

/* ---------- 6. Spelling Challenge ---------- */
const SpellingRunner: React.FC<{
  game: LearningItem;
  onComplete: (s: number, m: number) => void;
  onExit: () => void;
}> = ({ game, onComplete, onExit }) => {
  const words = game.spellingWords ?? [{ word: 'rainbow', clue: 'Colourful arch in the sky', emoji: '🌈' }];
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [score, setScore] = useState(0);
  const [checked, setChecked] = useState<'idle' | 'right' | 'wrong'>('idle');
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <GameFinishedCard
        score={score}
        total={words.length}
        onReplay={() => {
          setIdx(0);
          setInput('');
          setScore(0);
          setChecked('idle');
          setDone(false);
        }}
        onExit={onExit}
      />
    );
  }

  const w = words[idx];
  const check = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim().toLowerCase() === w.word.toLowerCase()) {
      setScore((s) => s + 1);
      setChecked('right');
    } else {
      setChecked('wrong');
    }
  };

  const next = () => {
    if (idx + 1 < words.length) {
      setIdx((i) => i + 1);
      setInput('');
      setChecked('idle');
    } else {
      setDone(true);
      onComplete(score, words.length);
    }
  };

  return (
    <div className="card-storybook rounded-3xl p-6 sm:p-8 text-center space-y-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-extrabold uppercase text-teal-700">
          Word {idx + 1} of {words.length}
        </span>
        <SpeakButton text={`Spell the word: ${w.word}. Clue: ${w.clue}`} label="Hear Word" size="lg" />
      </div>
      <div className="text-6xl">{w.emoji}</div>
      <p className="text-lg font-bold text-slate-700">Clue: {w.clue}</p>
      <p className="text-xs font-extrabold text-slate-400">
        {w.word.length} letters • Starts with “{w.word[0].toUpperCase()}”
      </p>

      <form onSubmit={check} className="max-w-sm mx-auto space-y-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type the spelling here..."
          className="w-full text-center text-2xl font-display font-bold tracking-widest rounded-2xl border-2 border-amber-300 px-4 py-3 bg-[#FFFBF2]"
        />
        {checked === 'idle' || checked === 'wrong' ? (
          <button
            type="submit"
            className="btn-playful w-full rounded-2xl bg-[#FF6B4A] text-white py-3 font-extrabold cursor-pointer"
          >
            Check Spelling
          </button>
        ) : (
          <button
            type="button"
            onClick={next}
            className="btn-playful w-full rounded-2xl bg-teal-600 text-white py-3 font-extrabold cursor-pointer"
          >
            {idx + 1 < words.length ? 'Next Word →' : 'Finish Spelling Bee! 🐝'}
          </button>
        )}
      </form>

      {checked === 'right' && (
        <p className="text-emerald-700 font-extrabold text-lg">🎉 Spot on! “{w.word}” is spelled perfectly!</p>
      )}
      {checked === 'wrong' && (
        <div className="space-y-2">
          <p className="text-orange-700 font-bold">
            💛 Great try! Have another listen or peek: <strong>{w.word}</strong>
          </p>
          <button type="button" onClick={next} className="text-sm font-extrabold text-teal-700 underline cursor-pointer">
            Move to next word →
          </button>
        </div>
      )}
    </div>
  );
};

/* ---------- 7. Fill-in-the-Gap ---------- */
const FillGapRunner: React.FC<{
  game: LearningItem;
  onComplete: (s: number, m: number) => void;
  onExit: () => void;
}> = ({ game, onComplete, onExit }) => {
  const items = game.fillGapItems ?? [];
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <GameFinishedCard
        score={score}
        total={items.length}
        onReplay={() => {
          setIdx(0);
          setPicked(null);
          setScore(0);
          setDone(false);
        }}
        onExit={onExit}
      />
    );
  }

  const item = items[idx];
  const pick = (opt: string) => {
    if (picked) return;
    setPicked(opt);
    if (opt === item.answer) setScore((s) => s + 1);
  };

  return (
    <div className="card-storybook rounded-3xl p-6 sm:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <span className="text-xs font-extrabold uppercase text-teal-700">
          Sentence {idx + 1} of {items.length}
        </span>
        <SpeakButton text={item.sentence.replace('___', 'blank')} label="Listen" />
      </div>
      <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-relaxed text-center bg-[#FFFBF2] border-2 border-amber-200 rounded-2xl p-6">
        {item.sentence.split('___')[0]}
        <span className="inline-block min-w-[110px] border-b-4 border-[#FF6B4A] px-2 text-[#FF6B4A]">
          {picked || '_____'}
        </span>
        {item.sentence.split('___')[1]}
      </p>
      <div className="grid sm:grid-cols-2 gap-3">
        {item.options.map((opt) => (
          <button
            key={opt}
            type="button"
            disabled={Boolean(picked)}
            onClick={() => pick(opt)}
            className={`btn-playful rounded-2xl border-2 p-4 text-lg font-extrabold cursor-pointer ${
              picked
                ? opt === item.answer
                  ? 'bg-emerald-100 border-emerald-500'
                  : opt === picked
                    ? 'bg-orange-100 border-orange-400'
                    : 'bg-slate-50 border-slate-200 opacity-50'
                : 'bg-white border-amber-200 hover:border-teal-500'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
      {picked && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
          <p className="font-bold text-emerald-950 text-sm">{item.explanation}</p>
          <button
            type="button"
            onClick={() => {
              if (idx + 1 < items.length) {
                setIdx((i) => i + 1);
                setPicked(null);
              } else {
                setDone(true);
                onComplete(score, items.length);
              }
            }}
            className="btn-playful rounded-xl bg-teal-600 text-white px-5 py-2.5 font-extrabold text-sm shrink-0 cursor-pointer"
          >
            {idx + 1 < items.length ? 'Next Sentence →' : 'Finish! 🎉'}
          </button>
        </div>
      )}
    </div>
  );
};

/* ---------- 8. Riddles ---------- */
const RiddlesRunner: React.FC<{
  game: LearningItem;
  onComplete: (s: number, m: number) => void;
  onExit: () => void;
}> = ({ game, onComplete, onExit }) => {
  const riddles = game.riddles ?? [];
  const [idx, setIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [solved, setSolved] = useState(0);

  const r = riddles[idx];
  if (!r) return null;

  return (
    <div className="card-storybook rounded-3xl p-6 sm:p-8 text-center space-y-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-extrabold uppercase text-teal-700">
          Riddle {idx + 1} of {riddles.length}
        </span>
        <SpeakButton text={r.question} label="Hear Riddle" />
      </div>
      <div className="text-6xl">{r.emoji}</div>
      <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">“{r.question}”</h2>

      {showHint && (
        <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 text-sm font-bold text-amber-950">
          <Lightbulb className="w-4 h-4 inline mr-1 text-amber-600" /> Hint: {r.hint}
        </div>
      )}

      {showAnswer && (
        <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-400 p-5 text-2xl font-display font-bold text-emerald-900 animate-pop-in">
          Answer: {r.answer}
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        {!showHint && !showAnswer && (
          <button
            type="button"
            onClick={() => setShowHint(true)}
            className="rounded-2xl bg-amber-100 text-amber-950 px-5 py-3 font-extrabold cursor-pointer"
          >
            💡 Need a Hint?
          </button>
        )}
        {!showAnswer ? (
          <button
            type="button"
            onClick={() => {
              setShowAnswer(true);
              setSolved((s) => s + 1);
            }}
            className="btn-playful rounded-2xl bg-[#FF6B4A] text-white px-6 py-3 font-extrabold cursor-pointer"
          >
            Reveal Answer! ✨
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (idx + 1 < riddles.length) {
                setIdx((i) => i + 1);
                setShowHint(false);
                setShowAnswer(false);
              } else {
                onComplete(solved, riddles.length);
                onExit();
              }
            }}
            className="btn-playful rounded-2xl bg-teal-600 text-white px-6 py-3 font-extrabold cursor-pointer"
          >
            {idx + 1 < riddles.length ? 'Next Riddle →' : 'Collect Stars & Finish! ⭐'}
          </button>
        )}
      </div>
    </div>
  );
};

/* ---------- 9. Jokes ---------- */
const JokesRunner: React.FC<{
  game: LearningItem;
  onComplete: (s: number, m: number) => void;
  onExit: () => void;
}> = ({ game, onComplete, onExit }) => {
  const jokes = game.jokes ?? [];
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [giggles, setGiggles] = useState(0);

  const j = jokes[idx];
  if (!j) return null;

  return (
    <div className="card-storybook rounded-3xl p-6 sm:p-8 text-center space-y-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-extrabold uppercase text-amber-700">
          Joke {idx + 1} of {jokes.length} • 😂 Giggles: {giggles}
        </span>
        <SpeakButton text={revealed ? `${j.setup} ${j.punchline}` : j.setup} label="Hear Joke" />
      </div>
      <div className="text-6xl">{j.emoji}</div>
      <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">{j.setup}</h2>

      {revealed && (
        <div className="rounded-3xl bg-amber-100 border-2 border-amber-400 p-5 text-2xl font-display font-bold text-amber-950 animate-pop-in">
          {j.punchline}
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        {!revealed ? (
          <button
            type="button"
            onClick={() => {
              setRevealed(true);
              setGiggles((g) => g + 1);
            }}
            className="btn-playful rounded-2xl bg-[#FF6B4A] text-white px-6 py-3 font-extrabold cursor-pointer"
          >
            <Smile className="w-5 h-5 inline mr-1.5" /> Show Punchline!
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (idx + 1 < jokes.length) {
                setIdx((i) => i + 1);
                setRevealed(false);
              } else {
                onComplete(jokes.length, jokes.length);
                onExit();
              }
            }}
            className="btn-playful rounded-2xl bg-teal-600 text-white px-6 py-3 font-extrabold cursor-pointer"
          >
            {idx + 1 < jokes.length ? 'Next Joke 😄' : 'Done Giggling! ⭐'}
          </button>
        )}
      </div>
    </div>
  );
};

/* ---------- 10. Memory Card Game ---------- */
const MEMORY_SYMBOLS = ['🦁', '🌻', '🌈', '🚀', '📚', '🥭'];

const MemoryRunner: React.FC<{
  game: LearningItem;
  onComplete: (s: number, m: number) => void;
  onExit: () => void;
}> = ({ onComplete, onExit }) => {
  const makeDeck = () =>
    [...MEMORY_SYMBOLS, ...MEMORY_SYMBOLS]
      .map((symbol, i) => ({ id: i, symbol }))
      .sort(() => Math.random() - 0.5);

  const [deck, setDeck] = useState(makeDeck);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);

  const tapCard = (index: number) => {
    if (flipped.length === 2 || flipped.includes(index) || matched.includes(deck[index].symbol)) return;
    const nextFlipped = [...flipped, index];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = nextFlipped;
      if (deck[a].symbol === deck[b].symbol) {
        const nextMatched = [...matched, deck[a].symbol];
        setMatched(nextMatched);
        setFlipped([]);
        if (nextMatched.length === MEMORY_SYMBOLS.length) {
          onComplete(MEMORY_SYMBOLS.length, MEMORY_SYMBOLS.length);
        }
      } else {
        window.setTimeout(() => setFlipped([]), 750);
      }
    }
  };

  if (matched.length === MEMORY_SYMBOLS.length) {
    return (
      <GameFinishedCard
        score={MEMORY_SYMBOLS.length}
        total={MEMORY_SYMBOLS.length}
        onReplay={() => {
          setDeck(makeDeck());
          setFlipped([]);
          setMatched([]);
          setMoves(0);
        }}
        onExit={onExit}
      />
    );
  }

  return (
    <div className="card-storybook rounded-3xl p-6 sm:p-8 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">🃏 Flip & Find Memory Cards</h1>
        <span className="text-sm font-extrabold text-teal-700">
          Pairs: {matched.length}/{MEMORY_SYMBOLS.length} • Moves: {moves}
        </span>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 max-w-lg mx-auto">
        {deck.map((card, i) => {
          const isUp = flipped.includes(i) || matched.includes(card.symbol);
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => tapCard(i)}
              className={`btn-playful aspect-square rounded-2xl border-2 text-4xl flex items-center justify-center cursor-pointer transition ${
                matched.includes(card.symbol)
                  ? 'bg-emerald-100 border-emerald-400'
                  : isUp
                    ? 'bg-white border-amber-400'
                    : 'bg-gradient-to-br from-[#FF6B4A] to-amber-500 border-orange-400 text-white'
              }`}
              aria-label={isUp ? card.symbol : 'Hidden memory card'}
            >
              {isUp ? card.symbol : '⭐'}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ---------- 11. Odd-One-Out ---------- */
const OddOneOutRunner: React.FC<{
  game: LearningItem;
  onComplete: (s: number, m: number) => void;
  onExit: () => void;
}> = ({ game, onComplete, onExit }) => {
  const items = game.oddOneOutItems ?? [];
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <GameFinishedCard
        score={score}
        total={items.length}
        onReplay={() => {
          setIdx(0);
          setPicked(null);
          setScore(0);
          setDone(false);
        }}
        onExit={onExit}
      />
    );
  }

  const cur = items[idx];
  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    if (i === cur.oddIndex) setScore((s) => s + 1);
  };

  return (
    <div className="card-storybook rounded-3xl p-6 sm:p-8 space-y-6 text-center">
      <span className="text-xs font-extrabold uppercase text-teal-700">
        Puzzle {idx + 1} of {items.length}
      </span>
      <h1 className="font-display text-2xl sm:text-3xl font-bold">🔍 Which one does NOT belong?</h1>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {cur.items.map((opt, i) => (
          <button
            key={opt.label}
            type="button"
            disabled={picked !== null}
            onClick={() => choose(i)}
            className={`btn-playful rounded-2xl border-2 p-5 flex flex-col items-center gap-2 cursor-pointer ${
              picked !== null
                ? i === cur.oddIndex
                  ? 'bg-emerald-100 border-emerald-500'
                  : i === picked
                    ? 'bg-orange-100 border-orange-400'
                    : 'bg-slate-50 border-slate-200 opacity-50'
                : 'bg-[#FFFBF2] border-amber-200 hover:border-[#FF6B4A]'
            }`}
          >
            <span className="text-5xl">{opt.emoji}</span>
            <span className="font-bold text-slate-900">{opt.label}</span>
          </button>
        ))}
      </div>
      {picked !== null && (
        <div className="space-y-3">
          <p className="font-bold text-slate-800 bg-amber-50 border border-amber-200 rounded-2xl p-4">
            {picked === cur.oddIndex ? '🌟 Spot on! ' : '💛 Good try! '}
            {cur.reason}
          </p>
          <button
            type="button"
            onClick={() => {
              if (idx + 1 < items.length) {
                setIdx((i) => i + 1);
                setPicked(null);
              } else {
                setDone(true);
                onComplete(score, items.length);
              }
            }}
            className="btn-playful rounded-2xl bg-teal-600 text-white px-6 py-3 font-extrabold cursor-pointer"
          >
            {idx + 1 < items.length ? 'Next Puzzle →' : 'Finish! 🎉'}
          </button>
        </div>
      )}
    </div>
  );
};

/* ---------- 13. Pattern Recognition ---------- */
const PatternRunner: React.FC<{
  game: LearningItem;
  onComplete: (s: number, m: number) => void;
  onExit: () => void;
}> = ({ game, onComplete, onExit }) => {
  const items = game.patternItems ?? [];
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <GameFinishedCard
        score={score}
        total={items.length}
        onReplay={() => {
          setIdx(0);
          setPicked(null);
          setScore(0);
          setDone(false);
        }}
        onExit={onExit}
      />
    );
  }

  const cur = items[idx];
  return (
    <div className="card-storybook rounded-3xl p-6 sm:p-8 space-y-6 text-center">
      <span className="text-xs font-extrabold uppercase text-teal-700">
        Pattern {idx + 1} of {items.length}
      </span>
      <h1 className="font-display text-2xl sm:text-3xl font-bold">🔷 What comes next in the pattern?</h1>
      <div className="flex justify-center flex-wrap gap-3 bg-[#FFFBF2] border-2 border-amber-200 rounded-2xl p-5">
        {cur.sequence.map((s, i) => (
          <span
            key={i}
            className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl font-display font-bold ${
              s === '?' ? 'bg-amber-200 border-2 border-dashed border-[#FF6B4A] text-[#FF6B4A]' : 'bg-white shadow-sm'
            }`}
          >
            {s === '?' && picked ? picked : s}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {cur.options.map((opt) => (
          <button
            key={opt}
            type="button"
            disabled={Boolean(picked)}
            onClick={() => {
              setPicked(opt);
              if (opt === cur.correctAnswer) setScore((s) => s + 1);
            }}
            className="btn-playful rounded-2xl bg-white border-2 border-sky-300 hover:bg-sky-50 py-4 text-3xl font-display font-bold cursor-pointer"
          >
            {opt}
          </button>
        ))}
      </div>
      {picked && (
        <div className="space-y-3">
          <p className="font-bold text-slate-800">
            {picked === cur.correctAnswer ? '🎉 Correct! ' : '💛 Nice try! '}
            {cur.explanation}
          </p>
          <button
            type="button"
            onClick={() => {
              if (idx + 1 < items.length) {
                setIdx((i) => i + 1);
                setPicked(null);
              } else {
                setDone(true);
                onComplete(score, items.length);
              }
            }}
            className="btn-playful rounded-2xl bg-teal-600 text-white px-6 py-3 font-extrabold cursor-pointer"
          >
            {idx + 1 < items.length ? 'Next Pattern →' : 'Finish! 🎉'}
          </button>
        </div>
      )}
    </div>
  );
};

/* ---------- 14. Sorting & Classification ---------- */
const SortingRunner: React.FC<{
  game: LearningItem;
  onComplete: (s: number, m: number) => void;
  onExit: () => void;
}> = ({ game, onComplete, onExit }) => {
  const buckets = game.sortingBuckets ?? ['Group A', 'Group B'];
  const items = game.sortingItems ?? [];
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [fb, setFb] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <GameFinishedCard
        score={score}
        total={items.length}
        onReplay={() => {
          setIdx(0);
          setScore(0);
          setFb(null);
          setDone(false);
        }}
        onExit={onExit}
      />
    );
  }

  const item = items[idx];
  const sortInto = (bucket: string) => {
    if (fb) return;
    const ok = bucket === item.bucket;
    const ns = ok ? score + 1 : score;
    if (ok) setScore(ns);
    setFb(ok ? `🌟 Yes! ${item.label} belongs in ${item.bucket}!` : `💛 ${item.label} belongs in ${item.bucket}!`);
    window.setTimeout(() => {
      setFb(null);
      if (idx + 1 < items.length) setIdx((i) => i + 1);
      else {
        setDone(true);
        onComplete(ns, items.length);
      }
    }, 950);
  };

  return (
    <div className="card-storybook rounded-3xl p-6 sm:p-8 text-center space-y-6">
      <span className="text-xs font-extrabold uppercase text-teal-700">
        Item {idx + 1} of {items.length}
      </span>
      <h1 className="font-display text-2xl sm:text-3xl font-bold">🧺 Sort into the right basket!</h1>
      <div className="rounded-3xl bg-amber-50 border-2 border-amber-300 p-6 max-w-xs mx-auto">
        <div className="text-6xl">{item.emoji}</div>
        <div className="font-display text-2xl font-bold mt-2">{item.label}</div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        {buckets.map((b) => (
          <button
            key={b}
            type="button"
            onClick={() => sortInto(b)}
            className="btn-playful rounded-2xl bg-teal-600 text-white py-5 px-4 text-xl font-display font-bold cursor-pointer"
          >
            {b}
          </button>
        ))}
      </div>
      {fb && <p className="font-extrabold text-teal-800">{fb}</p>}
    </div>
  );
};

/* ---------- 16. Speed Maths Arena (Timed OR Untimed!) ---------- */
function createMathProblem(level: 'easy' | 'medium') {
  const a = Math.floor(Math.random() * (level === 'easy' ? 10 : 12)) + 2;
  const b = Math.floor(Math.random() * (level === 'easy' ? 9 : 10)) + 1;
  const ops = level === 'easy' ? ['+', '-'] : ['+', '-', '×'];
  const op = ops[Math.floor(Math.random() * ops.length)];
  let answer = a + b;
  let text = `${a} + ${b}`;
  if (op === '-') {
    const big = Math.max(a, b);
    const small = Math.min(a, b);
    answer = big - small;
    text = `${big} − ${small}`;
  } else if (op === '×') {
    answer = a * b;
    text = `${a} × ${b}`;
  }
  const opts = new Set<number>([answer]);
  while (opts.size < 4) {
    const offset = Math.floor(Math.random() * 7) - 3;
    if (answer + offset >= 0) opts.add(answer + offset);
  }
  return { text, answer, options: Array.from(opts).sort((x, y) => x - y) };
}

const SpeedMathRunner: React.FC<{
  game: LearningItem;
  onComplete: (s: number, m: number) => void;
  onExit: () => void;
}> = ({ onComplete, onExit }) => {
  const [mode, setMode] = useState<'setup' | 'playing' | 'done'>('setup');
  const [timed, setTimed] = useState(true);
  const [level, setLevel] = useState<'easy' | 'medium'>('easy');
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [problem, setProblem] = useState(() => createMathProblem('easy'));
  const [flash, setFlash] = useState<string | null>(null);

  useEffect(() => {
    if (mode !== 'playing' || !timed) return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setMode('done');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode, timed]);

  useEffect(() => {
    if (mode === 'done') {
      onComplete(score, Math.max(1, attempts));
    }
  }, [mode]);

  const start = (useTimer: boolean) => {
    setTimed(useTimer);
    setTimeLeft(60);
    setScore(0);
    setAttempts(0);
    setProblem(createMathProblem(level));
    setMode('playing');
  };

  const answer = (val: number) => {
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    if (val === problem.answer) {
      setScore((s) => s + 1);
      setFlash('⚡ Correct! +1');
    } else {
      setFlash(`💛 ${problem.text} = ${problem.answer}`);
    }
    if (!timed && nextAttempts >= 10) {
      setMode('done');
      return;
    }
    setProblem(createMathProblem(level));
  };

  if (mode === 'setup') {
    return (
      <div className="card-storybook rounded-3xl p-6 sm:p-8 text-center space-y-6">
        <div className="text-6xl">⚡</div>
        <h1 className="font-display text-3xl font-bold">Lightning Maths Arena</h1>
        <p className="text-slate-600 font-semibold max-w-md mx-auto">
          Race against a 60-second timer — or choose Relaxed Untimed Play (10 calm questions, zero clock pressure)!
        </p>

        <div className="flex justify-center gap-2">
          <button
            type="button"
            onClick={() => setLevel('easy')}
            className={`px-4 py-2 rounded-xl font-bold text-sm cursor-pointer border-2 ${
              level === 'easy' ? 'bg-amber-100 border-amber-400' : 'bg-slate-50 border-slate-200'
            }`}
          >
            🌱 Level 1 (+ and −)
          </button>
          <button
            type="button"
            onClick={() => setLevel('medium')}
            className={`px-4 py-2 rounded-xl font-bold text-sm cursor-pointer border-2 ${
              level === 'medium' ? 'bg-indigo-100 border-indigo-400' : 'bg-slate-50 border-slate-200'
            }`}
          >
            🚀 Level 2 (+, −, and ×)
          </button>
        </div>

        <div className="flex flex-wrap justify-center gap-4">
          <button
            type="button"
            onClick={() => start(true)}
            className="btn-playful inline-flex items-center gap-2 rounded-2xl bg-[#FF6B4A] text-white px-6 py-4 font-extrabold cursor-pointer"
          >
            <Clock className="w-5 h-5" /> 60-Second Timed Challenge
          </button>
          <button
            type="button"
            onClick={() => start(false)}
            className="btn-playful inline-flex items-center gap-2 rounded-2xl bg-teal-600 text-white px-6 py-4 font-extrabold cursor-pointer"
          >
            <Sparkles className="w-5 h-5" /> Untimed Calm Play (10 Qs)
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'done') {
    return (
      <GameFinishedCard
        score={score}
        total={Math.max(1, attempts)}
        onReplay={() => setMode('setup')}
        onExit={onExit}
      />
    );
  }

  return (
    <div className="card-storybook rounded-3xl p-6 sm:p-8 text-center space-y-6">
      <div className="flex items-center justify-between">
        <span className="px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-900 font-extrabold text-sm">
          <CheckCircle2 className="w-4 h-4 inline mr-1" /> Score: {score}
        </span>
        {timed ? (
          <span className="px-3.5 py-1.5 rounded-full bg-amber-100 text-amber-950 font-extrabold text-sm">
            ⏱️ {timeLeft}s left
          </span>
        ) : (
          <span className="px-3.5 py-1.5 rounded-full bg-sky-100 text-sky-900 font-extrabold text-sm">
            Untimed • {attempts + 1} / 10
          </span>
        )}
      </div>

      <div className="font-display text-5xl sm:text-6xl font-bold text-slate-900 py-4">
        {problem.text} = ?
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {problem.options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => answer(opt)}
            className="btn-playful rounded-2xl bg-[#FFFBF2] border-2 border-amber-300 hover:border-[#FF6B4A] py-5 font-display text-3xl font-bold cursor-pointer"
          >
            {opt}
          </button>
        ))}
      </div>
      {flash && <p className="font-extrabold text-teal-700">{flash}</p>}
    </div>
  );
};
