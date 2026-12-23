import React from 'react';
import {
  BookOpen,
  Gamepad2,
  HelpCircle,
  Home,
  Music,
  PenTool,
  Shield,
  Sparkles,
  Star,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import teeMascotImg from '../../assets/tee-mascot.jpg';
import { useApp } from '../../context/AppContext';
import { AGE_BAND_INFO } from '../../data/curriculumMeta';
import type { AppView } from '../../types/models';

const CHILD_NAV_ITEMS: { view: AppView; label: string; short: string; icon: React.ReactNode }[] = [
  { view: 'child_home', label: 'Home', short: 'Home', icon: <Home className="w-5 h-5" /> },
  { view: 'learning_world', label: 'My Learning World', short: 'Learn', icon: <Sparkles className="w-5 h-5" /> },
  { view: 'play_zone', label: 'Play Zone', short: 'Play', icon: <Gamepad2 className="w-5 h-5" /> },
  { view: 'story_corner', label: 'Story Corner', short: 'Stories', icon: <BookOpen className="w-5 h-5" /> },
  { view: 'trace_write', label: 'Trace & Write', short: 'Trace', icon: <PenTool className="w-5 h-5" /> },
  { view: 'music_lullabies', label: 'Music & Lullabies', short: 'Music', icon: <Music className="w-5 h-5" /> },
  { view: 'ask_answer', label: 'Ask & Answer', short: 'Ask', icon: <HelpCircle className="w-5 h-5" /> },
  { view: 'rewards', label: 'Rewards', short: 'Stars', icon: <Trophy className="w-5 h-5" /> },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { backendMode, view, navigate, activeChild, parent, prefs, updatePrefs } = useApp();

  const isChildArea = [
    'child_home',
    'learning_world',
    'play_zone',
    'story_corner',
    'trace_write',
    'music_lullabies',
    'ask_answer',
    'rewards',
  ].includes(view);

  const isBedtimeMusic = view === 'music_lullabies';
  const bandInfo = activeChild ? AGE_BAND_INFO[activeChild.ageBand] : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF2] text-slate-900">
      {/* Honest Mode Disclosure Strip */}
      {backendMode === 'demo' && (
        <div className="bg-amber-950 text-amber-100 text-xs px-4 py-1.5 text-center font-medium">
          <span>
            ✨ <strong>Local Demo Mode:</strong> Accounts, progress, and Teacher Studio edits save in this browser.
            Connect Supabase in <code className="bg-amber-900 px-1 rounded">.env.local</code> for live cloud sync & private owner authentication.
          </span>
        </div>
      )}

      {/* Main Header */}
      <header
        className={`sticky top-0 z-30 border-b-2 transition-colors ${
          isBedtimeMusic
            ? 'bg-indigo-950/95 border-indigo-800 text-white'
            : 'bg-white/95 backdrop-blur border-[#F1E7D5] text-slate-900'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => navigate(isChildArea ? 'child_home' : 'welcome')}
            className="flex items-center gap-3 text-left group cursor-pointer"
          >
            <div className="w-11 h-11 rounded-2xl overflow-hidden ring-2 ring-[#FFB703] shadow-sm shrink-0">
              <img
                src={teeMascotImg}
                alt="Tehilah EduFun logo"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <div className="font-display text-lg sm:text-xl font-bold leading-tight flex items-center gap-1.5">
                <span className={isBedtimeMusic ? 'text-amber-300' : 'text-[#FF6B4A]'}>TEHILAH</span>
                <span className={isBedtimeMusic ? 'text-white' : 'text-teal-700'}>EDUFUN</span>
              </div>
              <div
                className={`text-[11px] font-bold tracking-wide ${
                  isBedtimeMusic ? 'text-indigo-200' : 'text-slate-500'
                }`}
              >
                Learn • Play • Explore • Grow
              </div>
            </div>
          </button>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Active Child Stars Pill */}
            {isChildArea && activeChild && (
              <button
                type="button"
                onClick={() => navigate('rewards')}
                className="inline-flex items-center gap-2 rounded-full bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 px-3 py-1.5 text-sm font-extrabold text-amber-950 transition cursor-pointer"
                title="View stars and badges"
              >
                <span>{activeChild.avatarEmoji}</span>
                <span className="hidden sm:inline">{activeChild.nickname}</span>
                <span className="inline-flex items-center gap-1 bg-white px-2 py-0.5 rounded-full text-amber-700">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                  {activeChild.stars}
                </span>
                {bandInfo && (
                  <span className="hidden md:inline text-xs font-bold text-amber-800">
                    • {bandInfo.name}
                  </span>
                )}
              </button>
            )}

            {/* Read Aloud Toggle */}
            <button
              type="button"
              onClick={() => updatePrefs({ readAloudEnabled: !prefs.readAloudEnabled })}
              className={`p-2 rounded-xl border text-xs font-bold flex items-center gap-1 cursor-pointer transition ${
                isBedtimeMusic
                  ? 'bg-indigo-900 border-indigo-700 text-indigo-100'
                  : prefs.readAloudEnabled
                    ? 'bg-sky-50 border-sky-200 text-sky-900'
                    : 'bg-slate-100 border-slate-200 text-slate-500'
              }`}
              title={prefs.readAloudEnabled ? 'Read-Aloud is ON' : 'Read-Aloud is OFF'}
              aria-label="Toggle Read-Aloud audio"
            >
              {prefs.readAloudEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span className="hidden lg:inline">{prefs.readAloudEnabled ? 'Voice On' : 'Voice Off'}</span>
            </button>

            {/* Reduced Motion Toggle */}
            <button
              type="button"
              onClick={() => updatePrefs({ reducedMotion: !prefs.reducedMotion })}
              className={`p-2 rounded-xl border text-xs font-bold flex items-center gap-1 cursor-pointer transition ${
                isBedtimeMusic
                  ? 'bg-indigo-900 border-indigo-700 text-indigo-100'
                  : prefs.reducedMotion
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}
              title="Toggle Calm / Reduced Motion"
              aria-label="Toggle reduced motion"
            >
              <Wind className="w-4 h-4" />
              <span className="hidden lg:inline">{prefs.reducedMotion ? 'Calm Motion' : 'Motion On'}</span>
            </button>

            {/* Teacher Studio Owner Button — ONLY shown on non-child adult/landing pages, never in child navigation */}
            {!isChildArea && (
              <button
                type="button"
                onClick={() => navigate('teacher_studio')}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold border bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100 transition cursor-pointer"
                title="Private Owner-Only Teacher Studio"
              >
                <Shield className="w-4 h-4" />
                <span>Teacher Studio</span>
              </button>
            )}

            {/* Parent / Grown-Ups Button */}
            <button
              type="button"
              onClick={() => navigate(parent ? 'parent_dashboard' : 'parent_auth')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold border transition cursor-pointer ${
                isBedtimeMusic
                  ? 'bg-indigo-800 border-indigo-600 text-white hover:bg-indigo-700'
                  : 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800'
              }`}
            >
              <Users className="w-4 h-4" />
              <span className="hidden sm:inline">{parent ? 'Parent Hub' : 'Parents'}</span>
            </button>
          </div>
        </div>

        {/* Child-facing Navigation Strip (Notice: NO Teacher Studio button here!) */}
        {isChildArea && (
          <nav
            aria-label="Child learning sections"
            className={`border-t overflow-x-auto ${
              isBedtimeMusic ? 'border-indigo-800 bg-indigo-950' : 'border-[#F1E7D5] bg-[#FFFBF2]'
            }`}
          >
            <div className="max-w-7xl mx-auto px-3 py-2 flex items-center gap-1.5 sm:gap-2 min-w-max">
              {CHILD_NAV_ITEMS.map((item) => {
                const active = view === item.view;
                return (
                  <button
                    key={item.view}
                    type="button"
                    onClick={() => navigate(item.view)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl text-sm font-bold transition cursor-pointer ${
                      active
                        ? 'bg-[#FF6B4A] text-white shadow-sm'
                        : isBedtimeMusic
                          ? 'text-indigo-200 hover:bg-indigo-900'
                          : 'text-slate-700 hover:bg-amber-100/70'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer with discreet Adult / Owner Teacher Studio entrance */}
      <footer className="border-t-2 border-[#F1E7D5] bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-600">
          <div>
            <p className="font-display font-bold text-slate-900">
              Tehilah EduFun — Where Learning Becomes an Adventure!
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Safe, ad-free Nigerian & British curriculum platform for ages 3–10. No public child profiles or open chat.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
            <button
              type="button"
              onClick={() => navigate('pricing')}
              className="text-teal-700 hover:underline cursor-pointer"
            >
              Plans & Pricing (₦6,000)
            </button>
            <span className="text-slate-300">•</span>
            <button
              type="button"
              onClick={() => navigate(parent ? 'parent_dashboard' : 'parent_auth')}
              className="text-slate-700 hover:underline cursor-pointer"
            >
              Parent Portal
            </button>
            <span className="text-slate-300">•</span>
            <button
              type="button"
              onClick={() => navigate('teacher_studio')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 px-3 py-1.5 cursor-pointer"
              title="Private Owner-Only Administrator Studio"
            >
              <Shield className="w-3.5 h-3.5" />
              Teacher Studio (Owner)
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
