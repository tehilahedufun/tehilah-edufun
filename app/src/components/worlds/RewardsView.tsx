import React from 'react';
import { Award, CheckCircle2, Lock, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BADGE_DEFINITIONS } from '../../data/curriculumMeta';
import { TeeMascot } from '../common/TeeMascot';

export const RewardsView: React.FC = () => {
  const { activeChild, records, navigate } = useApp();
  if (!activeChild) return null;

  const childRecords = records.filter((r) => r.childId === activeChild.id);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8 space-y-8 animate-pop-in">
      <div className="rounded-3xl bg-gradient-to-r from-amber-100 via-yellow-50 to-orange-50 border-2 border-amber-300 p-6 sm:p-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
              {activeChild.nickname}’s Star & Badge Gallery 🏆
            </h1>
            <p className="text-slate-700 font-semibold">
              Celebrate your personal milestones — no pressure, no stressful rankings, just joyful growth!
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <span className="inline-flex items-center gap-2 rounded-2xl bg-white border-2 border-amber-300 px-4 py-2 font-display text-xl font-bold text-amber-900">
                <Star className="w-6 h-6 fill-amber-400 text-amber-500" />
                {activeChild.stars} Total Stars
              </span>
              <span className="inline-flex items-center gap-2 rounded-2xl bg-white border-2 border-teal-300 px-4 py-2 font-display text-xl font-bold text-teal-900">
                <Award className="w-6 h-6 text-teal-600" />
                {activeChild.unlockedBadgeIds.length} / {BADGE_DEFINITIONS.length} Badges
              </span>
            </div>
          </div>
          <TeeMascot
            mood="celebrate"
            size="sm"
            message={`Way to go, ${activeChild.nickname}! Every single star shows how hard your brain is growing!`}
            className="max-w-md"
          />
        </div>
      </div>

      {/* Badges Grid */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-slate-900">Achievement Badges</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BADGE_DEFINITIONS.map((badge) => {
            const earned = activeChild.unlockedBadgeIds.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-3xl border-2 p-5 transition ${
                  earned
                    ? 'bg-white border-amber-300 shadow-md'
                    : 'bg-slate-50 border-slate-200 opacity-75'
                }`}
              >
                <div className="flex items-start justify-between">
                  <span className={`text-4xl ${earned ? '' : 'grayscale opacity-50'}`}>{badge.emoji}</span>
                  {earned ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Earned!
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-200 text-slate-600 text-xs font-bold">
                      <Lock className="w-3.5 h-3.5" /> {badge.requirementText}
                    </span>
                  )}
                </div>
                <h3 className="font-display text-xl font-bold mt-3 text-slate-900">{badge.title}</h3>
                <p className="text-sm text-slate-600 mt-1">{badge.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Completed Activities */}
      <section className="card-storybook rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold">Recent Completed Adventures</h2>
          <button
            type="button"
            onClick={() => navigate('play_zone')}
            className="text-sm font-extrabold text-[#FF6B4A] hover:underline cursor-pointer"
          >
            Earn more stars in Play Zone →
          </button>
        </div>

        {childRecords.length === 0 ? (
          <p className="text-slate-600 font-medium py-4">
            Complete your first lesson, story, or Play Zone game to see your achievements here!
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {childRecords.slice(0, 10).map((rec) => (
              <div key={rec.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-slate-900">{rec.contentTitle}</p>
                  <p className="text-xs text-slate-500 font-semibold">
                    {rec.subject} • {rec.topic} • {new Date(rec.completedAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-sky-50 text-sky-900 text-xs font-extrabold">
                    Score: {rec.score}/{rec.maxScore}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold">
                    +{rec.starsEarned} ⭐
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
