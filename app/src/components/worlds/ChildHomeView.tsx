import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Gamepad2,
  GraduationCap,
  HelpCircle,
  Music,
  PenTool,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AGE_BAND_INFO, CURRICULUM_LABELS } from '../../data/curriculumMeta';
import { filterLearningContent } from '../../utils/contentFilter';
import { TeeMascot } from '../common/TeeMascot';
import type { AppView } from '../../types/models';

export const ChildHomeView: React.FC = () => {
  const { activeChild, childrenList, selectChild, publishedItems, navigate, records } = useApp();

  if (!activeChild) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center space-y-4">
        <TeeMascot
          mood="welcome"
          message="Ask your parent to create your explorer profile so we can start learning together!"
        />
        <button
          type="button"
          onClick={() => navigate('parent_dashboard')}
          className="btn-playful rounded-2xl bg-[#FF6B4A] text-white px-6 py-3 font-extrabold cursor-pointer"
        >
          Go to Parent Hub
        </button>
      </div>
    );
  }

  const band = AGE_BAND_INFO[activeChild.ageBand];
  const isLittle = activeChild.ageBand === '3-5';
  const myLessons = filterLearningContent(publishedItems, {
    ageBand: activeChild.ageBand,
    curriculum: activeChild.curriculum,
    type: 'lesson',
    publishedOnly: true,
  });
  const myRecords = records.filter((r) => r.childId === activeChild.id);

  const worldTiles: {
    view: AppView;
    title: string;
    desc: string;
    emoji: string;
    gradient: string;
    icon: React.ReactNode;
  }[] = [
    {
      view: 'learning_world',
      title: 'My Learning World',
      desc: isLittle
        ? 'Jolly Phonics, CVC words, counting & playtime!'
        : activeChild.ageBand === '9-10'
          ? 'Curriculum lessons, Common Entrance mocks & chess!'
          : 'Fun lessons, quizzes & car racing playtime!',
      emoji: band.emoji,
      gradient: 'from-amber-400 to-orange-500',
      icon: <Sparkles className="w-6 h-6" />,
    },
    {
      view: 'play_zone',
      title: 'Play Zone',
      desc: '16 interactive games: quizzes, unscramble, riddles, memory & speed maths!',
      emoji: '🎮',
      gradient: 'from-teal-500 to-emerald-500',
      icon: <Gamepad2 className="w-6 h-6" />,
    },
    {
      view: 'story_corner',
      title: 'Story Corner',
      desc: 'Read-along illustrated stories with sentence highlighting & narration.',
      emoji: '📖',
      gradient: 'from-rose-500 to-pink-500',
      icon: <BookOpen className="w-6 h-6" />,
    },
    {
      view: 'trace_write',
      title: 'Trace & Write',
      desc: 'Trace A–Z, cursive letters, open 4 numbers, shapes & CVC words!',
      emoji: '✏️',
      gradient: 'from-sky-500 to-blue-600',
      icon: <PenTool className="w-6 h-6" />,
    },
    {
      view: 'music_lullabies',
      title: 'Music & Lullabies',
      desc: 'Sing alphabet & phonics songs or relax with gentle bedtime lullabies.',
      emoji: '🎵',
      gradient: 'from-indigo-600 to-indigo-800',
      icon: <Music className="w-6 h-6" />,
    },
    {
      view: 'ask_answer',
      title: 'Ask & Answer',
      desc: 'Curious questions about Science, Nigeria, Animals, Space & Nature!',
      emoji: '💡',
      gradient: 'from-amber-500 to-yellow-500',
      icon: <HelpCircle className="w-6 h-6" />,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8 space-y-8 animate-pop-in">
      {/* Child Welcome Hero */}
      <section className={`rounded-3xl border-2 ${band.accentBorder} ${band.accentBg} p-5 sm:p-7 shadow-sm`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${band.badgeColor}`}>
                {band.emoji} {band.name} ({band.ages})
              </span>
              <span className="px-3 py-1 rounded-full bg-white text-slate-700 border border-slate-200 text-xs font-bold">
                {CURRICULUM_LABELS[activeChild.curriculum]}
              </span>
              <span className="px-3 py-1 rounded-full bg-white text-slate-700 border border-slate-200 text-xs font-bold">
                {activeChild.classLevel}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
              Welcome back, {activeChild.nickname}! {activeChild.avatarEmoji}
            </h1>
            <p className="text-slate-700 font-semibold max-w-2xl">{band.tagline} {band.description}</p>

            {/* Quick Child Switcher for Families with Multiple Children */}
            {childrenList.length > 1 && (
              <div className="pt-1 flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold uppercase text-slate-500">Switch Learner:</span>
                {childrenList.map((child) => (
                  <button
                    key={child.id}
                    type="button"
                    onClick={() => selectChild(child.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold transition cursor-pointer ${
                      child.id === activeChild.id
                        ? 'bg-slate-900 text-white shadow'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-amber-50'
                    }`}
                  >
                    <span>{child.avatarEmoji}</span>
                    <span>{child.nickname}</span>
                    <span className="opacity-75">({child.ageBand})</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:w-[400px]">
            <TeeMascot
              mood="welcome"
              message={
                isLittle
                  ? `Hi ${activeChild.nickname}! Let’s sing, trace, and learn a fun sound today!`
                  : activeChild.ageBand === '9-10'
                    ? `Ready to level up, ${activeChild.nickname}? Try a lesson or test yourself on a Common Entrance Mock!`
                    : `Hi ${activeChild.nickname}! Finish a lesson and test today to unlock ${band.playtimeRewardName}!`
              }
            />
          </div>
        </div>
      </section>

      {/* Common Entrance Fast-Track Banner for Young Achievers (9–10) */}
      {activeChild.ageBand === '9-10' && (
        <section className="rounded-3xl bg-gradient-to-r from-indigo-700 to-teal-700 text-white p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-md">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <GraduationCap className="w-7 h-7 text-amber-300" />
            </div>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold">
                Common Entrance Exam Prep Center (JSS1 Ready!)
              </h2>
              <p className="text-indigo-100 text-sm font-medium mt-0.5">
                Practice Maths, Quantitative Reasoning, English, Verbal Reasoning & General Paper with step-by-step Answer Guides!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('learning_world')}
            className="btn-playful rounded-2xl bg-amber-400 text-slate-950 px-5 py-3 font-extrabold text-sm whitespace-nowrap cursor-pointer"
          >
            Open Mock Exams →
          </button>
        </section>
      )}

      {/* Main 6 World Navigation Cards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Choose Your Adventure
          </h2>
          <button
            type="button"
            onClick={() => navigate('rewards')}
            className="inline-flex items-center gap-1.5 text-sm font-extrabold text-amber-800 bg-amber-100 px-3.5 py-1.5 rounded-full hover:bg-amber-200 cursor-pointer"
          >
            <Trophy className="w-4 h-4" />
            {activeChild.stars} {activeChild.stars === 1 ? 'Star' : 'Stars'} • {activeChild.unlockedBadgeIds.length}{' '}
            {activeChild.unlockedBadgeIds.length === 1 ? 'Badge' : 'Badges'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {worldTiles.map((tile) => (
            <button
              key={tile.view}
              type="button"
              onClick={() => navigate(tile.view)}
              className="card-storybook rounded-3xl p-5 sm:p-6 text-left flex flex-col justify-between group cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${tile.gradient} text-white flex items-center justify-center text-3xl shadow-md`}
                  >
                    {tile.emoji}
                  </div>
                  <span className="w-9 h-9 rounded-full bg-slate-100 group-hover:bg-[#FF6B4A] group-hover:text-white flex items-center justify-center transition">
                    <ArrowRight className="w-5 h-5" />
                  </span>
                </div>
                <h3 className={`font-display font-bold text-slate-900 ${isLittle ? 'text-2xl' : 'text-xl'}`}>
                  {tile.title}
                </h3>
                <p className="text-sm text-slate-600 font-medium mt-1.5 leading-relaxed">{tile.desc}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-extrabold text-[#FF6B4A] uppercase tracking-wide">
                Tap to Explore →
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Recommended Lessons + Progress Snapshot */}
      <section className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card-storybook rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold">Today’s Lessons for {activeChild.nickname}</h2>
            <button
              type="button"
              onClick={() => navigate('learning_world')}
              className="text-sm font-extrabold text-teal-700 hover:underline cursor-pointer"
            >
              See all →
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {myLessons.slice(0, 4).map((lesson) => (
              <div
                key={lesson.id}
                className="rounded-2xl border-2 border-[#F1E7D5] bg-[#FFFBF2] p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-3xl">{lesson.emoji}</span>
                    <span className="text-[11px] font-extrabold bg-white px-2.5 py-0.5 rounded-full border border-amber-200 text-slate-700">
                      {lesson.subject}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold mt-2 text-slate-900">{lesson.title}</h3>
                  <p className="text-xs text-slate-600 mt-1">{lesson.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('learning_world')}
                  className="btn-playful w-full rounded-xl bg-teal-600 text-white py-2 text-sm font-extrabold cursor-pointer"
                >
                  Start Lesson + Test 🎮
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="card-storybook rounded-3xl p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div>
            <h2 className="font-display text-2xl font-bold">My Adventure Progress</h2>
            <p className="text-xs font-semibold text-slate-500 mt-1">
              Every lesson, quiz & story grows your knowledge!
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-center">
                <Star className="w-6 h-6 text-amber-500 fill-amber-400 mx-auto" />
                <div className="font-display text-3xl font-bold text-amber-900 mt-1">{activeChild.stars}</div>
                <div className="text-xs font-bold text-amber-800">Stars Earned</div>
              </div>
              <div className="rounded-2xl bg-teal-50 border border-teal-200 p-4 text-center">
                <Trophy className="w-6 h-6 text-teal-600 mx-auto" />
                <div className="font-display text-3xl font-bold text-teal-900 mt-1">{myRecords.length}</div>
                <div className="text-xs font-bold text-teal-800">Completed</div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-orange-50 border border-orange-200 p-4">
            <p className="text-xs font-extrabold uppercase text-[#FF6B4A]">Playtime Reward Ready!</p>
            <p className="font-display font-bold text-slate-900 mt-0.5">{band.playtimeRewardName}</p>
            <p className="text-xs text-slate-600 mt-1">{band.playtimeRewardDesc}</p>
          </div>
        </div>
      </section>
    </div>
  );
};
