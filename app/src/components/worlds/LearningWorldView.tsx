import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  Gamepad2,
  GraduationCap,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AGE_BAND_INFO, CURRICULUM_LABELS, POSITIVE_FEEDBACK } from '../../data/curriculumMeta';
import type { AgeBand, Curriculum, LearningItem } from '../../types/models';
import { filterLearningContent } from '../../utils/contentFilter';
import { SpeakButton } from '../common/SpeakButton';
import { TeeMascot } from '../common/TeeMascot';
import { PlaytimeRewardArena } from '../playtime/PlaytimeRewardArena';

type LessonStage = 'browse' | 'slides' | 'assessment' | 'playtime' | 'exam';

export const LearningWorldView: React.FC = () => {
  const { activeChild, publishedItems, recordActivityCompletion, stopSpeech } = useApp();

  const defaultBand: AgeBand = activeChild?.ageBand ?? '3-5';
  const [selectedBand, setSelectedBand] = useState<AgeBand>(defaultBand);
  const [selectedCurriculum, setSelectedCurriculum] = useState<Curriculum | 'all'>(
    activeChild?.curriculum ?? 'all'
  );
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [tab, setTab] = useState<'lessons' | 'common_entrance'>('lessons');

  // Active lesson / exam runner state
  const [stage, setStage] = useState<LessonStage>('browse');
  const [activeItem, setActiveItem] = useState<LearningItem | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);

  // Assessment state
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [assessmentDone, setAssessmentDone] = useState(false);

  // Common Entrance Mock Exam state
  const [examTimed, setExamTimed] = useState(false);
  const [examSecondsLeft, setExamSecondsLeft] = useState(900);
  const [examAnswers, setExamAnswers] = useState<Record<string, number>>({});
  const [examSubmitted, setExamSubmitted] = useState(false);

  useEffect(() => {
    if (activeChild) {
      setSelectedBand(activeChild.ageBand);
      setSelectedCurriculum(activeChild.curriculum);
    }
  }, [activeChild?.id]);

  // Countdown timer for timed Common Entrance mock exam
  useEffect(() => {
    if (stage !== 'exam' || !examTimed || examSubmitted) return;
    const id = window.setInterval(() => {
      setExamSecondsLeft((sec) => {
        if (sec <= 1) {
          setExamSubmitted(true);
          return 0;
        }
        return sec - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [stage, examTimed, examSubmitted]);

  const lessons = filterLearningContent(publishedItems, {
    ageBand: selectedBand,
    curriculum: selectedCurriculum,
    subject: selectedSubject,
    type: 'lesson',
    publishedOnly: true,
  });

  const commonEntranceExams = filterLearningContent(publishedItems, {
    type: 'common_entrance',
    publishedOnly: true,
  });

  const availableSubjects = Array.from(
    new Set(
      filterLearningContent(publishedItems, {
        ageBand: selectedBand,
        type: 'lesson',
        publishedOnly: true,
      }).map((i) => i.subject)
    )
  );

  const startLesson = (item: LearningItem) => {
    stopSpeech();
    setActiveItem(item);
    setSlideIdx(0);
    setQIdx(0);
    setPicked(null);
    setScore(0);
    setAssessmentDone(false);
    setStage('slides');
  };

  const startCommonEntrance = (exam: LearningItem, timed: boolean) => {
    stopSpeech();
    setActiveItem(exam);
    setExamTimed(timed);
    setExamSecondsLeft((exam.examDurationMinutes || 15) * 60);
    setExamAnswers({});
    setExamSubmitted(false);
    setStage('exam');
  };

  const closeActive = () => {
    stopSpeech();
    setStage('browse');
    setActiveItem(null);
  };

  /* =========================================================================
   * STAGE 1: INTERACTIVE LESSON SLIDES (+ OPTIONAL VIDEO LESSON)
   * ========================================================================= */
  if (stage === 'slides' && activeItem) {
    const slides = activeItem.lessonSlides ?? [
      {
        heading: activeItem.title,
        body: activeItem.instructions || activeItem.learningObjective,
        visualEmoji: activeItem.emoji,
      },
    ];
    const current = slides[slideIdx];
    const isLastSlide = slideIdx === slides.length - 1;

    return (
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6 animate-pop-in">
        {/* Progress Stepper */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={closeActive}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Lessons
          </button>
          <div className="flex items-center gap-2 text-xs font-extrabold">
            <span className="px-3 py-1 rounded-full bg-[#FF6B4A] text-white">1. Lesson</span>
            <span className="text-slate-400">→</span>
            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-500">2. Test</span>
            <span className="text-slate-400">→</span>
            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-500">3. Playtime Game!</span>
          </div>
        </div>

        <div className="card-storybook rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-teal-700">
                {activeItem.subject} • Slide {slideIdx + 1} of {slides.length}
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                {activeItem.emoji} {activeItem.title}
              </h1>
            </div>
            <SpeakButton
              text={`${current.heading}. ${current.jollyStory ?? ''} ${current.body} ${current.example ?? ''}`}
              label="Read Lesson"
              size="lg"
            />
          </div>

          {/* Optional Teacher-Uploaded Video Lesson */}
          {activeItem.videoUrl && slideIdx === 0 && (
            <div className="rounded-2xl overflow-hidden border-2 border-amber-200 bg-slate-950">
              <video controls className="w-full max-h-[360px]" src={activeItem.videoUrl}>
                Your browser does not support video playback.
              </video>
            </div>
          )}

          {/* Optional Image */}
          {activeItem.imageUrl && slideIdx === 0 && (
            <img
              src={activeItem.imageUrl}
              alt={activeItem.altText || activeItem.title}
              className="rounded-2xl max-h-60 object-cover mx-auto border-2 border-amber-100"
            />
          )}

          {/* Lesson Slide Content */}
          <div className="rounded-3xl bg-[#FFFBF2] border-2 border-amber-200 p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-4">
              {current.visualEmoji && (
                <div className="text-5xl sm:text-6xl shrink-0">{current.visualEmoji}</div>
              )}
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">{current.heading}</h2>
                {current.phonicsSound && (
                  <span className="inline-block mt-1 px-3 py-1 rounded-full bg-amber-200 text-amber-950 text-xs font-extrabold">
                    🔊 Sound: {current.phonicsSound}
                  </span>
                )}
              </div>
            </div>

            {current.jollyStory && (
              <div className="rounded-2xl bg-white border-2 border-orange-200 p-4 text-base sm:text-lg text-slate-800 leading-relaxed">
                <span className="text-xs font-extrabold uppercase text-[#FF6B4A] block mb-1">
                  📖 Storyline
                </span>
                {current.jollyStory}
              </div>
            )}

            <p className="text-base sm:text-lg font-semibold text-slate-800 leading-relaxed">
              {current.body}
            </p>

            {current.example && (
              <div className="rounded-2xl bg-teal-50 border border-teal-200 px-4 py-3 text-sm sm:text-base font-bold text-teal-950">
                ✨ Example: {current.example}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={slideIdx === 0}
              onClick={() => {
                stopSpeech();
                setSlideIdx((i) => Math.max(0, i - 1));
              }}
              className="px-5 py-3 rounded-2xl bg-slate-100 text-slate-700 font-bold disabled:opacity-40 cursor-pointer"
            >
              ← Previous
            </button>

            {!isLastSlide ? (
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  setSlideIdx((i) => i + 1);
                }}
                className="btn-playful inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-teal-600 text-white font-extrabold cursor-pointer"
              >
                Next Part <ArrowRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  setStage('assessment');
                }}
                className="btn-playful inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#FF6B4A] text-white font-extrabold cursor-pointer"
              >
                Take Mini Test Assessment →
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* =========================================================================
   * STAGE 2: MANDATORY POST-LESSON TEST ASSESSMENT
   * ========================================================================= */
  if (stage === 'assessment' && activeItem) {
    const questions = activeItem.questions ?? [];
    const currentQ = questions[qIdx];

    const handlePick = (optionIndex: number) => {
      if (picked !== null || !currentQ) return;
      setPicked(optionIndex);
      if (optionIndex === currentQ.correctIndex) {
        setScore((s) => s + 1);
      }
    };

    const handleNextQuestion = () => {
      stopSpeech();
      if (qIdx + 1 < questions.length) {
        setQIdx((i) => i + 1);
        setPicked(null);
      } else {
        const earned = Math.max(2, score + 1);
        recordActivityCompletion({
          contentId: activeItem.id,
          contentTitle: activeItem.title,
          contentType: 'lesson',
          subject: activeItem.subject,
          topic: activeItem.topic,
          score,
          maxScore: questions.length,
          starsEarned: earned,
        });
        setAssessmentDone(true);
      }
    };

    return (
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6 animate-pop-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={closeActive}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Exit Lesson
          </button>
          <div className="flex items-center gap-2 text-xs font-extrabold">
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">✓ 1. Lesson</span>
            <span className="text-slate-400">→</span>
            <span className="px-3 py-1 rounded-full bg-[#FF6B4A] text-white">2. Test Assessment</span>
            <span className="text-slate-400">→</span>
            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-500">3. Playtime Game!</span>
          </div>
        </div>

        {assessmentDone || !currentQ ? (
          <div className="card-storybook rounded-3xl p-8 text-center space-y-6">
            <div className="text-6xl">🏆</div>
            <h2 className="font-display text-3xl font-bold text-slate-900">
              Test Complete! You Scored {score} / {questions.length}!
            </h2>
            <TeeMascot
              mood="celebrate"
              message={`Fantastic learning! You earned ${Math.max(2, score + 1)} stars and unlocked ${AGE_BAND_INFO[selectedBand].playtimeRewardName}!`}
              className="max-w-xl mx-auto text-left"
            />
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => setStage('playtime')}
                className="btn-playful inline-flex items-center gap-2 rounded-2xl bg-[#FF6B4A] text-white px-7 py-4 text-lg font-extrabold cursor-pointer"
              >
                <Gamepad2 className="w-6 h-6" />
                Unlock Playtime Reward Game!
              </button>
              <button
                type="button"
                onClick={closeActive}
                className="rounded-2xl bg-slate-100 text-slate-700 px-5 py-3.5 font-bold cursor-pointer"
              >
                Back to Lessons
              </button>
            </div>
          </div>
        ) : (
          <div className="card-storybook rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-teal-700">
                Post-Lesson Assessment • Question {qIdx + 1} of {questions.length}
              </span>
              <SpeakButton
                text={`${currentQ.prompt}. Options: ${currentQ.options.join(', ')}`}
                label="Read Question"
              />
            </div>

            <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#FF6B4A] to-amber-400 transition-all"
                style={{ width: `${((qIdx + 1) / questions.length) * 100}%` }}
              />
            </div>

            {currentQ.visual && <div className="text-5xl text-center">{currentQ.visual}</div>}

            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 text-center">
              {currentQ.prompt}
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              {currentQ.options.map((opt, idx) => {
                const isSelected = picked === idx;
                const isCorrect = idx === currentQ.correctIndex;
                let style = 'bg-[#FFFBF2] border-amber-200 hover:border-[#FF6B4A] text-slate-900';
                if (picked !== null) {
                  if (isCorrect) style = 'bg-emerald-100 border-emerald-500 text-emerald-950';
                  else if (isSelected) style = 'bg-orange-100 border-orange-400 text-orange-950';
                  else style = 'bg-slate-50 border-slate-200 text-slate-400';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={picked !== null}
                    onClick={() => handlePick(idx)}
                    className={`btn-playful rounded-2xl border-2 p-5 text-lg font-extrabold text-left cursor-pointer transition ${style}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <div className="space-y-4 animate-pop-in">
                <TeeMascot
                  mood={picked === currentQ.correctIndex ? 'celebrate' : 'encourage'}
                  size="sm"
                  message={`${
                    picked === currentQ.correctIndex
                      ? POSITIVE_FEEDBACK.correct[qIdx % POSITIVE_FEEDBACK.correct.length]
                      : POSITIVE_FEEDBACK.encourage[qIdx % POSITIVE_FEEDBACK.encourage.length]
                  } ${currentQ.explanation}`}
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="btn-playful rounded-2xl bg-teal-600 text-white px-6 py-3 font-extrabold cursor-pointer"
                  >
                    {qIdx + 1 < questions.length ? 'Next Question →' : 'See My Score & Unlock Playtime! 🎉'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  /* =========================================================================
   * STAGE 3: UNLOCKED AGE-APPROPRIATE PLAYTIME REWARD GAME
   * ========================================================================= */
  if (stage === 'playtime') {
    return (
      <div className="max-w-5xl mx-auto px-4 py-6">
        <PlaytimeRewardArena ageBand={selectedBand} onFinishPlaytime={closeActive} />
      </div>
    );
  }

  /* =========================================================================
   * COMMON ENTRANCE MOCK EXAM RUNNER + FULL ANSWER GUIDE (AGES 9–10)
   * ========================================================================= */
  if (stage === 'exam' && activeItem) {
    const questions = activeItem.questions ?? [];
    const totalCorrect = questions.reduce(
      (acc, q) => acc + (examAnswers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    const pct = questions.length ? Math.round((totalCorrect / questions.length) * 100) : 0;
    const mins = Math.floor(examSecondsLeft / 60);
    const secs = String(examSecondsLeft % 60).padStart(2, '0');

    const submitExam = () => {
      setExamSubmitted(true);
      recordActivityCompletion({
        contentId: activeItem.id,
        contentTitle: activeItem.title,
        contentType: 'common_entrance',
        subject: activeItem.subject,
        topic: activeItem.topic,
        score: totalCorrect,
        maxScore: questions.length,
        starsEarned: Math.max(3, totalCorrect),
      });
    };

    return (
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6 animate-pop-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={closeActive}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Common Entrance Center
          </button>
          {examTimed && !examSubmitted && (
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-900 text-amber-300 font-extrabold text-sm">
              <Clock className="w-4 h-4" /> Time Remaining: {mins}:{secs}
            </span>
          )}
        </div>

        <div className="card-storybook rounded-3xl p-6 sm:p-8 space-y-6">
          <div>
            <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-900 text-xs font-extrabold">
              🎓 JSS1 Common Entrance Mock Exam
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-2">{activeItem.title}</h1>
            <p className="text-sm text-slate-600 mt-1">{activeItem.instructions}</p>
          </div>

          {examSubmitted && (
            <div className="rounded-3xl bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-300 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-emerald-950">
                    Exam Score: {totalCorrect} / {questions.length} ({pct}%)
                  </h2>
                  <p className="text-sm font-semibold text-emerald-800">
                    {pct >= 75
                      ? 'Outstanding Common Entrance readiness! Review the Answer Guide below and enjoy your Chess/Word Tiles playtime!'
                      : 'Great practice! Study the step-by-step Answer Guide below to boost your score even higher!'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBand('9-10');
                    setStage('playtime');
                  }}
                  className="btn-playful rounded-2xl bg-indigo-600 text-white px-5 py-3 font-extrabold text-sm cursor-pointer"
                >
                  ♟️ Play Chess / Word Tiles Reward!
                </button>
              </div>
            </div>
          )}

          <div className="space-y-5">
            {questions.map((q, idx) => {
              const userChoice = examAnswers[q.id];
              return (
                <div key={q.id} className="rounded-2xl border-2 border-slate-200 p-5 space-y-3 bg-white">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-bold text-slate-900 text-base sm:text-lg">
                      {idx + 1}. {q.prompt}
                    </h3>
                    <SpeakButton text={q.prompt} label="Listen" size="sm" variant="soft" />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, optIdx) => {
                      const chosen = userChoice === optIdx;
                      const isRight = optIdx === q.correctIndex;
                      let cls = 'bg-slate-50 border-slate-200 hover:border-indigo-400';
                      if (!examSubmitted && chosen) cls = 'bg-indigo-100 border-indigo-600 text-indigo-950';
                      if (examSubmitted) {
                        if (isRight) cls = 'bg-emerald-100 border-emerald-500 text-emerald-950';
                        else if (chosen && !isRight) cls = 'bg-rose-100 border-rose-400 text-rose-950';
                      }
                      return (
                        <button
                          key={`${q.id}-${optIdx}`}
                          type="button"
                          disabled={examSubmitted}
                          onClick={() => setExamAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                          className={`rounded-xl border-2 px-4 py-3 text-left font-bold text-sm cursor-pointer transition ${cls}`}
                        >
                          <span className="mr-2 font-extrabold">{String.fromCharCode(65 + optIdx)}.</span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {examSubmitted && (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm font-semibold text-amber-950 flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      <div>{q.explanation}</div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!examSubmitted && (
            <div className="flex items-center justify-between pt-3">
              <p className="text-sm font-bold text-slate-600">
                Answered {Object.keys(examAnswers).length} of {questions.length} questions
              </p>
              <button
                type="button"
                onClick={submitExam}
                className="btn-playful rounded-2xl bg-[#FF6B4A] text-white px-7 py-3.5 font-extrabold cursor-pointer"
              >
                Submit Mock Exam & View Answer Guide
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* =========================================================================
   * BROWSE LESSONS & COMMON ENTRANCE CENTER
   * ========================================================================= */
  const bandInfo = AGE_BAND_INFO[selectedBand];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8 space-y-6 animate-pop-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            My Learning World {bandInfo.emoji}
          </h1>
          <p className="text-slate-600 font-semibold mt-1">
            Every lesson follows our joyful 3-step loop: <strong>Lesson → Mini Test → Age Playtime Game!</strong>
          </p>
        </div>

        {/* Age Band Switcher */}
        <div className="flex flex-wrap gap-2">
          {(['3-5', '6-8', '9-10'] as AgeBand[]).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => {
                setSelectedBand(b);
                setSelectedSubject('all');
                if (b !== '9-10') setTab('lessons');
              }}
              className={`px-4 py-2 rounded-2xl text-sm font-extrabold border-2 transition cursor-pointer ${
                selectedBand === b
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-amber-200 hover:bg-amber-50'
              }`}
            >
              {AGE_BAND_INFO[b].emoji} {AGE_BAND_INFO[b].name} ({b})
            </button>
          ))}
        </div>
      </div>

      {/* Sub-tabs (Lessons vs Common Entrance Prep) */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border-2 border-[#F1E7D5] rounded-2xl p-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('lessons')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-extrabold cursor-pointer ${
              tab === 'lessons' ? 'bg-[#FF6B4A] text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <BookOpenCheck className="w-4 h-4" />
            Interactive Lessons ({lessons.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('common_entrance')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-extrabold cursor-pointer ${
              tab === 'common_entrance' ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-800'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            Common Entrance Mock Exams (Ages 9–10)
          </button>
        </div>

        {tab === 'lessons' && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by curriculum"
              value={selectedCurriculum}
              onChange={(e) => setSelectedCurriculum(e.target.value as Curriculum | 'all')}
              className="rounded-xl border-2 border-slate-200 px-3 py-1.5 text-sm font-bold bg-white"
            >
              <option value="all">🌍 All Curricula</option>
              <option value="nigerian">🇳🇬 Nigerian Curriculum</option>
              <option value="british">🇬🇧 British Curriculum</option>
            </select>
            <select
              aria-label="Filter by subject"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="rounded-xl border-2 border-slate-200 px-3 py-1.5 text-sm font-bold bg-white"
            >
              <option value="all">📚 All Subjects</option>
              {availableSubjects.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {tab === 'lessons' ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {lessons.map((lesson) => (
            <div key={lesson.id} className="card-storybook rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-4xl">{lesson.emoji}</span>
                  <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-extrabold text-amber-950">
                    {lesson.subject}
                  </span>
                </div>
                <h2 className="font-display text-xl font-bold text-slate-900">{lesson.title}</h2>
                <p className="text-sm text-slate-600 font-medium">{lesson.subtitle || lesson.learningObjective}</p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold">
                    {CURRICULUM_LABELS[lesson.curriculum]}
                  </span>
                  {lesson.classLevels.slice(0, 2).map((cl) => (
                    <span key={cl} className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 text-[11px] font-bold">
                      {cl}
                    </span>
                  ))}
                  {lesson.videoUrl && (
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[11px] font-extrabold">
                      🎬 Video Lesson
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <p className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  Includes Test + {bandInfo.playtimeRewardName}
                </p>
                <button
                  type="button"
                  onClick={() => startLesson(lesson)}
                  className="btn-playful w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FF6B4A] text-white py-3 font-extrabold text-sm cursor-pointer"
                >
                  <PlayCircle className="w-5 h-5" /> Start Lesson
                </button>
              </div>
            </div>
          ))}
          {lessons.length === 0 && (
            <div className="col-span-full card-storybook rounded-3xl p-8 text-center">
              <TeeMascot
                mood="thinking"
                message="No published lessons match that filter yet! Try switching to All Subjects or create one in Teacher Studio."
                className="max-w-lg mx-auto text-left"
              />
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          <div className="rounded-3xl bg-indigo-50 border-2 border-indigo-200 p-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <TeeMascot
              mood="thinking"
              size="sm"
              message="Preparing for Junior Secondary School (JSS1)? Take a realistic Common Entrance Mock Exam and study every step in the Answer Guide!"
            />
            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-indigo-200 text-xs font-extrabold text-indigo-900 shrink-0">
              <Award className="w-4 h-4 text-amber-500" /> Past-Style Questions + Full Solutions
            </span>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {commonEntranceExams.map((exam) => (
              <div key={exam.id} className="card-storybook rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-4xl">{exam.emoji}</span>
                  <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-900 text-xs font-extrabold">
                    {exam.questions?.length || 0} Questions • Answer Guide Included
                  </span>
                </div>
                <h2 className="font-display text-2xl font-bold text-slate-900">{exam.title}</h2>
                <p className="text-sm text-slate-600 font-medium">{exam.subtitle}</p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => startCommonEntrance(exam, true)}
                    className="btn-playful flex-1 rounded-2xl bg-indigo-600 text-white py-3 px-4 font-extrabold text-sm cursor-pointer"
                  >
                    ⏱️ Timed Mock ({exam.examDurationMinutes || 15} mins)
                  </button>
                  <button
                    type="button"
                    onClick={() => startCommonEntrance(exam, false)}
                    className="btn-playful flex-1 rounded-2xl bg-teal-600 text-white py-3 px-4 font-extrabold text-sm cursor-pointer"
                  >
                    📖 Untimed Practice
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
