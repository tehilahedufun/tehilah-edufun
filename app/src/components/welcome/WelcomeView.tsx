import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Gamepad2,
  GraduationCap,
  Music,
  PenTool,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import teeMascotImg from '../../assets/tee-mascot.jpg';
import { useApp } from '../../context/AppContext';
import { AGE_BAND_INFO } from '../../data/curriculumMeta';
import type { AgeBand } from '../../types/models';
import { formatDualPrice } from '../../utils/pricing';
import { TeeMascot } from '../common/TeeMascot';

export const WelcomeView: React.FC = () => {
  const { navigate, childrenList, selectChild, parent } = useApp();
  const price = formatDualPrice();

  const launchWorld = (band: AgeBand) => {
    const match = childrenList.find((c) => c.ageBand === band);
    if (match) selectChild(match.id);
    navigate('child_home');
  };

  return (
    <div className="space-y-14 pb-12 animate-pop-in">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#FFFBF2] via-amber-50 to-orange-50 border-b-2 border-[#F1E7D5]">
        <div className="max-w-7xl mx-auto px-4 py-10 sm:py-16 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="px-3.5 py-1.5 rounded-full bg-teal-600 text-white text-xs font-extrabold">
                🇳🇬 Nigerian & 🇬🇧 British Curricula
              </span>
              <span className="px-3.5 py-1.5 rounded-full bg-amber-200 text-amber-950 text-xs font-extrabold">
                Ages 3–10 • Safe & Ad-Free
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 leading-[1.08]">
              Where Learning Becomes an Adventure!
            </h1>

            <p className="text-lg sm:text-xl text-slate-700 font-semibold leading-relaxed max-w-2xl">
              Meet <strong>TEE</strong> and explore joyful interactive lessons, post-lesson assessments with age-appropriate playtime rewards, 16 educational games, read-aloud stories, cursive & open-4 tracing, lullabies, and Common Entrance mock exams!
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => navigate('child_home')}
                className="btn-playful inline-flex items-center gap-2 rounded-2xl bg-[#FF6B4A] text-white px-7 py-4 text-base sm:text-lg font-extrabold cursor-pointer"
              >
                <Sparkles className="w-5 h-5" /> Start Exploring with TEE
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => navigate(parent ? 'parent_dashboard' : 'parent_auth')}
                className="btn-playful inline-flex items-center gap-2 rounded-2xl bg-white border-2 border-slate-900 text-slate-900 px-6 py-4 text-base font-extrabold cursor-pointer"
              >
                <Users className="w-5 h-5" /> {parent ? 'Open Parent Hub' : 'Parent Sign In / Register'}
              </button>
            </div>

            {/* Pricing Teaser Pill */}
            <div className="inline-flex flex-wrap items-center gap-3 rounded-2xl bg-white border-2 border-amber-300 px-4 py-3 shadow-sm">
              <div>
                <span className="text-xs font-extrabold uppercase text-teal-700 block">
                  All-Access Family Membership
                </span>
                <span className="font-display text-xl font-bold text-slate-900">
                  {price.ngn} <span className="text-sm font-sans font-bold text-slate-600">/ month</span>
                </span>
                <span className="ml-2 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-extrabold">
                  ≈ {price.usd}
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigate('pricing')}
                className="text-sm font-extrabold text-[#FF6B4A] hover:underline cursor-pointer"
              >
                View Plan Details →
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="card-storybook rounded-[2rem] p-6 w-full max-w-md bg-white space-y-5">
              <div className="rounded-3xl overflow-hidden bg-[#FFFBF2] border-2 border-amber-200">
                <img
                  src={teeMascotImg}
                  alt="TEE, the original Tehilah EduFun mascot"
                  className="w-full h-72 object-cover"
                />
              </div>
              <TeeMascot
                mood="welcome"
                size="sm"
                message="Hi! I’m TEE! Choose your age world below and let’s learn, play, explore, and grow together!"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Three Distinct Age Worlds */}
      <section className="max-w-7xl mx-auto px-4 space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            Three Learning Worlds Tailored by Age
          </h2>
          <p className="text-slate-600 font-semibold">
            Every lesson includes a gentle test assessment followed by an unlocked, age-appropriate playtime reward!
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {(['3-5', '6-8', '9-10'] as AgeBand[]).map((bandKey) => {
            const band = AGE_BAND_INFO[bandKey];
            return (
              <div
                key={bandKey}
                className={`card-storybook rounded-3xl p-6 flex flex-col justify-between gap-5 ${band.accentBg} ${band.accentBorder}`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-5xl">{band.emoji}</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${band.badgeColor}`}>
                      {band.ages}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-slate-900">{band.name}</h3>
                  <p className="text-sm font-semibold text-slate-700 leading-relaxed">{band.description}</p>
                  <div className="rounded-2xl bg-white/90 border border-amber-200 p-3 text-xs font-bold text-slate-700 space-y-1">
                    <p className="text-[#FF6B4A] uppercase font-extrabold">🎮 Post-Test Playtime Reward:</p>
                    <p>{band.playtimeRewardName}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => launchWorld(bandKey)}
                  className="btn-playful w-full rounded-2xl bg-slate-900 text-white py-3.5 font-extrabold text-sm cursor-pointer"
                >
                  Enter {band.name} →
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Feature Pillars */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              icon: <Gamepad2 className="w-6 h-6 text-teal-600" />,
              title: '16 Interactive Play Zone Games',
              text: 'Quizzes, word unscramble, picture match, memory cards, riddles, jokes, sorting, patterns & timed/untimed speed maths.',
            },
            {
              icon: <PenTool className="w-6 h-6 text-sky-600" />,
              title: 'Trace & Write (Open 4 + Cursive)',
              text: 'Touch, mouse & stylus canvas for A–Z, lowercase print & cursive handwriting, authentic open-top number 4, shapes & CVC words.',
            },
            {
              icon: <BookOpen className="w-6 h-6 text-rose-600" />,
              title: 'Read-Aloud Story Corner',
              text: 'Original African/Nigerian, moral, adventure & bedtime stories with highlighted narration and comprehension checks.',
            },
            {
              icon: <Music className="w-6 h-6 text-indigo-600" />,
              title: 'Music & Bedtime Lullabies',
              text: 'Playable nursery rhymes, ABC & phonics melodies, plus calm low-motion lullaby mode with zero forced autoplay.',
            },
            {
              icon: <GraduationCap className="w-6 h-6 text-amber-600" />,
              title: 'Common Entrance Exam Prep',
              text: 'Realistic JSS1 mock exams (Maths, Quantitative, English, Verbal & General Paper) with step-by-step Answer Guides.',
            },
            {
              icon: <ShieldCheck className="w-6 h-6 text-emerald-600" />,
              title: 'Child-Safe & Parent-Controlled',
              text: 'Zero ads, zero open chat, zero public child profiles. Private Owner Teacher Studio updates content live with no code edits.',
            },
          ].map((feat) => (
            <div key={feat.title} className="card-storybook rounded-3xl p-6 space-y-2.5">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center">
                {feat.icon}
              </div>
              <h3 className="font-display text-xl font-bold text-slate-900">{feat.title}</h3>
              <p className="text-sm text-slate-600 font-medium leading-relaxed">{feat.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom Callout */}
      <section className="max-w-5xl mx-auto px-4">
        <div className="rounded-3xl bg-slate-900 text-white p-7 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-amber-300 text-xs font-extrabold uppercase">
              <CheckCircle2 className="w-4 h-4" /> Trusted by Parents & Educators
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              Full Family Access for {price.ngn} / month ({price.usd})
            </h2>
            <p className="text-slate-300 text-sm font-medium">
              Includes multiple child profiles, both Nigerian & British curricula, and complete parent progress reports.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('pricing')}
            className="btn-playful rounded-2xl bg-[#FF6B4A] text-white px-7 py-4 font-extrabold whitespace-nowrap cursor-pointer"
          >
            See Membership Plan →
          </button>
        </div>
      </section>
    </div>
  );
};
