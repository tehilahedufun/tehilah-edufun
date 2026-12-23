import React, { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import storyCornerImg from '../../assets/story-corner.jpg';
import { useApp } from '../../context/AppContext';
import { speechService } from '../../services/speechService';
import type { LearningItem, StoryCategory } from '../../types/models';
import { TeeMascot } from '../common/TeeMascot';

const STORY_CATEGORIES: (StoryCategory | 'All')[] = [
  'All',
  'African & Nigerian',
  'Adventure',
  'Bedtime',
  'Moral',
  'Animal',
  'Educational',
  'Friendship & Kindness',
];

export const StoryCornerView: React.FC = () => {
  const { publishedItems, prefs, recordActivityCompletion, stopSpeech } = useApp();
  const [catFilter, setCatFilter] = useState<StoryCategory | 'All'>('All');
  const [activeStory, setActiveStory] = useState<LearningItem | null>(null);

  // Narration & Highlighting state
  const [readingState, setReadingState] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [activeParaIdx, setActiveParaIdx] = useState<number>(-1);

  // Comprehension Quiz state
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizChecked, setQuizChecked] = useState(false);

  const stories = useMemo(
    () =>
      publishedItems.filter(
        (item) =>
          item.type === 'story' &&
          item.story &&
          (catFilter === 'All' || item.story.category === catFilter)
      ),
    [publishedItems, catFilter]
  );

  const openStory = (item: LearningItem) => {
    stopSpeech();
    setActiveStory(item);
    setReadingState('idle');
    setActiveParaIdx(-1);
    setAnswers({});
    setQuizChecked(false);
  };

  const closeStory = () => {
    stopSpeech();
    setActiveStory(null);
    setReadingState('idle');
    setActiveParaIdx(-1);
  };

  const handlePlayNarration = (fromIndex = 0) => {
    if (!activeStory?.story) return;
    if (readingState === 'paused') {
      speechService.resume();
      setReadingState('playing');
      return;
    }
    setReadingState('playing');
    speechService.speakParagraphs(activeStory.story.paragraphs, fromIndex, {
      rate: prefs.speechRate,
      voiceURI: prefs.voiceURI || undefined,
      onSegmentChange: (i) => setActiveParaIdx(i),
      onSequenceComplete: () => {
        setReadingState('idle');
        setActiveParaIdx(-1);
      },
      onError: () => setReadingState('idle'),
    });
  };

  const handlePauseNarration = () => {
    speechService.pause();
    setReadingState('paused');
  };

  const handleReplayNarration = () => {
    stopSpeech();
    handlePlayNarration(0);
  };

  const handleCheckComprehension = () => {
    if (!activeStory?.story) return;
    setQuizChecked(true);
    const qs = activeStory.story.comprehension;
    const score = qs.reduce((acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0), 0);
    recordActivityCompletion({
      contentId: activeStory.id,
      contentTitle: activeStory.title,
      contentType: 'story',
      subject: activeStory.subject,
      topic: activeStory.topic,
      score,
      maxScore: qs.length,
      starsEarned: Math.max(2, score + 1),
    });
  };

  if (activeStory && activeStory.story) {
    const story = activeStory.story;
    const qs = story.comprehension;
    const score = qs.reduce((acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0), 0);

    return (
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6 animate-pop-in">
        <button
          type="button"
          onClick={closeStory}
          className="inline-flex items-center gap-2 text-sm font-extrabold text-slate-700 hover:text-slate-950 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Story Corner
        </button>

        <article className="card-storybook rounded-3xl overflow-hidden">
          <div className="bg-gradient-to-r from-amber-100 via-orange-50 to-rose-50 p-6 sm:p-8 border-b-2 border-amber-200">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="px-3 py-1 rounded-full bg-white border border-amber-300 text-xs font-extrabold text-amber-900">
                  {story.coverEmoji} {story.category} • {story.authorNote}
                </span>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 mt-2">
                  {activeStory.title}
                </h1>
              </div>

              {/* Narration Controls (Play, Pause, Replay — never autoplays!) */}
              {speechService.isSupported() && (
                <div className="flex flex-wrap items-center gap-2">
                  {readingState !== 'playing' ? (
                    <button
                      type="button"
                      onClick={() => handlePlayNarration(activeParaIdx >= 0 ? activeParaIdx : 0)}
                      className="btn-playful inline-flex items-center gap-2 rounded-2xl bg-[#FF6B4A] text-white px-5 py-3 font-extrabold text-sm cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      {readingState === 'paused' ? 'Resume Story' : 'Read Aloud'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handlePauseNarration}
                      className="btn-playful inline-flex items-center gap-2 rounded-2xl bg-amber-400 text-amber-950 px-5 py-3 font-extrabold text-sm cursor-pointer"
                    >
                      <Pause className="w-4 h-4 fill-current" /> Pause
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleReplayNarration}
                    className="inline-flex items-center gap-1.5 rounded-2xl bg-white border-2 border-amber-200 text-slate-800 px-4 py-3 font-bold text-sm hover:bg-amber-50 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" /> Replay
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Highlighted Read-Along Story Paragraphs */}
          <div className="p-6 sm:p-8 space-y-4">
            <p className="text-xs font-extrabold uppercase text-slate-400">
              Tip: Tap any paragraph to hear TEE read from that part!
            </p>
            {story.paragraphs.map((para, idx) => {
              const isHighlighted = activeParaIdx === idx;
              return (
                <p
                  key={idx}
                  onClick={() => handlePlayNarration(idx)}
                  className={`text-lg sm:text-xl leading-relaxed font-medium rounded-2xl p-4 transition cursor-pointer ${
                    isHighlighted
                      ? 'bg-amber-100 border-2 border-amber-400 text-slate-950 shadow-sm'
                      : 'hover:bg-amber-50/70 text-slate-800 border-2 border-transparent'
                  }`}
                >
                  {para}
                </p>
              );
            })}

            <div className="rounded-2xl bg-teal-50 border-2 border-teal-200 p-5 flex items-start gap-3 mt-4">
              <Sparkles className="w-6 h-6 text-teal-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-extrabold uppercase text-teal-800">Story Lesson / Moral</p>
                <p className="font-display text-lg font-bold text-teal-950 mt-0.5">{story.moral}</p>
              </div>
            </div>
          </div>
        </article>

        {/* Comprehension Questions */}
        {qs.length > 0 && (
          <section className="card-storybook rounded-3xl p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              📝 Story Comprehension Check
            </h2>
            <div className="space-y-4">
              {qs.map((q, idx) => (
                <div key={q.id} className="rounded-2xl border-2 border-slate-200 p-4 space-y-3">
                  <p className="font-bold text-slate-900">
                    {idx + 1}. {q.prompt}
                  </p>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, optIdx) => {
                      const picked = answers[q.id] === optIdx;
                      const isRight = optIdx === q.correctIndex;
                      let cls = 'bg-slate-50 border-slate-200 hover:border-[#FF6B4A]';
                      if (!quizChecked && picked) cls = 'bg-amber-100 border-amber-500';
                      if (quizChecked) {
                        if (isRight) cls = 'bg-emerald-100 border-emerald-500 text-emerald-950';
                        else if (picked) cls = 'bg-orange-100 border-orange-400';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={quizChecked}
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                          className={`rounded-xl border-2 px-4 py-3 text-left font-bold text-sm cursor-pointer ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {quizChecked && (
                    <p className="text-xs font-bold text-teal-800 bg-teal-50 rounded-xl p-2.5">
                      ✨ {q.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {!quizChecked ? (
              <button
                type="button"
                onClick={handleCheckComprehension}
                className="btn-playful rounded-2xl bg-teal-600 text-white px-6 py-3.5 font-extrabold cursor-pointer"
              >
                Check My Answers & Earn Stars! ⭐
              </button>
            ) : (
              <TeeMascot
                mood="celebrate"
                size="sm"
                message={`Wonderful reading! You got ${score} out of ${qs.length} comprehension questions right and earned stars!`}
              />
            )}
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8 space-y-6 animate-pop-in">
      {/* Illustrated Hero Banner */}
      <section className="relative rounded-3xl overflow-hidden border-2 border-amber-200 shadow-md">
        <img
          src={storyCornerImg}
          alt="Magical sunlit African baobab tree with friendly savanna animals gathered around a glowing storybook"
          className="w-full h-56 sm:h-72 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/35 to-transparent flex items-end p-6 sm:p-8">
          <div className="text-white space-y-1.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-amber-950 text-xs font-extrabold">
              <BookOpen className="w-3.5 h-3.5" /> Original Illustrated Read-Along Library
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold">Story Corner</h1>
            <p className="text-amber-100 font-semibold text-sm sm:text-base">
              African & Nigerian tales, adventures, moral stories & bedtime books with highlighted read-aloud narration!
            </p>
          </div>
        </div>
      </section>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {STORY_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCatFilter(cat)}
            className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-extrabold border-2 cursor-pointer transition ${
              catFilter === cat
                ? 'bg-[#FF6B4A] text-white border-[#FF6B4A]'
                : 'bg-white text-slate-700 border-amber-200 hover:bg-amber-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Stories Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {stories.map((item) => (
          <article key={item.id} className="card-storybook rounded-3xl p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-5xl">{item.story?.coverEmoji || item.emoji}</span>
                <span className="px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-800 text-xs font-extrabold">
                  {item.story?.category}
                </span>
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900">{item.title}</h2>
              <p className="text-sm text-slate-600 font-medium">{item.subtitle}</p>
              <p className="text-xs font-bold text-teal-800 bg-teal-50 rounded-xl px-3 py-2">
                💛 Moral: {item.story?.moral}
              </p>
            </div>
            <button
              type="button"
              onClick={() => openStory(item)}
              className="btn-playful w-full rounded-2xl bg-[#FF6B4A] text-white py-3 font-extrabold text-sm cursor-pointer"
            >
              📖 Open & Read Aloud
            </button>
          </article>
        ))}
        {stories.length === 0 && (
          <div className="col-span-full card-storybook rounded-3xl p-8 text-center">
            <p className="font-bold text-slate-600">
              No stories in this category yet — switch to “All” or add a new story in Teacher Studio!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
