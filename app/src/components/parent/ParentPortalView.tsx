import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Edit3,
  LogOut,
  Plus,
  Shield,
  Sparkles,
  Star,
  Trash2,
  UserPlus,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  AGE_BAND_INFO,
  BRITISH_YEARS,
  CHILD_AVATARS,
  CURRICULUM_LABELS,
  NIGERIAN_CLASSES,
} from '../../data/curriculumMeta';
import { speechService } from '../../services/speechService';
import type { AgeBand, ChildProfile, Curriculum } from '../../types/models';
import { formatDualPrice } from '../../utils/pricing';
import { TeeMascot } from '../common/TeeMascot';

export const ParentPortalView: React.FC = () => {
  const {
    backendMode,
    view,
    navigate,
    parent,
    childrenList,
    activeChild,
    selectChild,
    addChild,
    updateChild,
    deleteChild,
    signInParent,
    registerParent,
    signOut,
    records,
    prefs,
    updatePrefs,
  } = useApp();

  // Auth form state
  const [authTab, setAuthTab] = useState<'signin' | 'register'>('signin');
  const [email, setEmail] = useState('parent@tehilahedufun.demo');
  const [password, setPassword] = useState('family123');
  const [displayName, setDisplayName] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Add/Edit Child Profile Form state
  const [showChildForm, setShowChildForm] = useState(false);
  const [editingChildId, setEditingChildId] = useState<string | null>(null);
  const [nickname, setNickname] = useState('');
  const [avatarEmoji, setAvatarEmoji] = useState('🦁');
  const [ageBand, setAgeBand] = useState<AgeBand>('3-5');
  const [curriculum, setCurriculum] = useState<Curriculum>('both');
  const [classLevel, setClassLevel] = useState<string>('Nursery 2');

  const voices = useMemo(() => speechService.getVoices(), []);
  const price = formatDualPrice();

  const selectedChild = activeChild ?? childrenList[0];
  const childRecords = useMemo(
    () => (selectedChild ? records.filter((r) => r.childId === selectedChild.id) : []),
    [records, selectedChild]
  );

  // Compute subject strengths and areas needing practice (always before conditional returns)
  const subjectStats = useMemo(() => {
    const map = new Map<string, { score: number; max: number; count: number }>();
    childRecords.forEach((rec) => {
      const cur = map.get(rec.subject) ?? { score: 0, max: 0, count: 0 };
      cur.score += rec.score;
      cur.max += Math.max(1, rec.maxScore);
      cur.count += 1;
      map.set(rec.subject, cur);
    });
    return Array.from(map.entries()).map(([subject, stat]) => ({
      subject,
      pct: Math.round((stat.score / stat.max) * 100),
      count: stat.count,
    }));
  }, [childRecords]);

  const strengths = subjectStats.filter((s) => s.pct >= 75);
  const practiceAreas = subjectStats.filter((s) => s.pct < 75);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    const res =
      authTab === 'signin'
        ? await signInParent(email, password)
        : await registerParent(email, password, displayName);
    setAuthLoading(false);
    if (res.error) {
      setAuthError(res.error);
    } else {
      navigate('parent_dashboard');
    }
  };

  const openNewChildForm = () => {
    setEditingChildId(null);
    setNickname('');
    setAvatarEmoji('🦁');
    setAgeBand('3-5');
    setCurriculum('both');
    setClassLevel('Nursery 1');
    setShowChildForm(true);
  };

  const openEditChildForm = (child: ChildProfile) => {
    setEditingChildId(child.id);
    setNickname(child.nickname);
    setAvatarEmoji(child.avatarEmoji);
    setAgeBand(child.ageBand);
    setCurriculum(child.curriculum);
    setClassLevel(child.classLevel);
    setShowChildForm(true);
  };

  const handleSaveChild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) return;
    if (editingChildId) {
      await updateChild(editingChildId, {
        nickname: nickname.trim(),
        avatarEmoji,
        ageBand,
        curriculum,
        classLevel,
      });
    } else {
      await addChild({
        nickname: nickname.trim(),
        avatarEmoji,
        ageBand,
        curriculum,
        classLevel,
      });
    }
    setShowChildForm(false);
  };

  /* =========================================================================
   * PARENT SIGN-IN / REGISTRATION VIEW
   * ========================================================================= */
  if (!parent || view === 'parent_auth') {
    return (
      <div className="max-w-xl mx-auto px-4 py-10 space-y-6 animate-pop-in">
        <TeeMascot
          mood="welcome"
          size="sm"
          message="Welcome, grown-up! Sign in or create a family account to manage your children’s learning profiles and progress."
        />

        <div className="card-storybook rounded-3xl p-6 sm:p-8 space-y-5">
          {backendMode === 'demo' && (
            <div className="rounded-2xl bg-amber-50 border border-amber-300 p-3.5 text-xs font-semibold text-amber-950">
              <strong>Demo Mode Notice:</strong> Supabase credentials are not configured yet, so sign-in saves locally in this browser. Never treat demo browser storage as production security.
            </div>
          )}

          <div className="flex rounded-2xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setAuthTab('signin')}
              className={`flex-1 py-2.5 rounded-xl text-sm font-extrabold cursor-pointer ${
                authTab === 'signin' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Parent Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthTab('register')}
              className={`flex-1 py-2.5 rounded-xl text-sm font-extrabold cursor-pointer ${
                authTab === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Create Family Account
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authTab === 'register' && (
              <div>
                <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">
                  Parent Full Name
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Mrs. Adeola Okafor"
                  className="w-full rounded-xl border-2 border-slate-200 px-3.5 py-2.5 font-semibold"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border-2 border-slate-200 px-3.5 py-2.5 font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-xl border-2 border-slate-200 px-3.5 py-2.5 font-semibold"
              />
            </div>

            {authError && (
              <p className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-sm font-bold text-rose-700">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="btn-playful w-full rounded-2xl bg-[#FF6B4A] text-white py-3.5 font-extrabold cursor-pointer"
            >
              {authLoading
                ? 'Please wait...'
                : authTab === 'signin'
                  ? 'Sign In to Parent Hub'
                  : 'Create Parent Account'}
            </button>
          </form>

          <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-500">Are you the Tehilah EduFun Founder / Admin?</span>
            <button
              type="button"
              onClick={() => navigate('teacher_studio')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 px-3.5 py-2 text-xs font-extrabold cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5" /> Open Teacher Studio (Owner) →
            </button>
          </div>

          <p className="text-xs text-slate-500 text-center">
            Privacy-first design: We only ask for a child’s nickname and age band — no public child profiles or chat.
          </p>
        </div>
      </div>
    );
  }

  /* =========================================================================
   * PARENT DASHBOARD: CHILD PROFILES + PROGRESS INSIGHTS + ACCESSIBILITY
   * ========================================================================= */

  const classOptions =
    curriculum === 'nigerian'
      ? [...NIGERIAN_CLASSES]
      : curriculum === 'british'
        ? [...BRITISH_YEARS]
        : [...NIGERIAN_CLASSES, ...BRITISH_YEARS];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8 space-y-8 animate-pop-in">
      {/* Top Parent Account Bar */}
      <section className="rounded-3xl bg-slate-900 text-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
            Parent Family Hub • Private Account
          </span>
          <h1 className="font-display text-3xl font-bold mt-1">
            Hello, {parent.displayName} 👋
          </h1>
          <p className="text-sm text-slate-300 mt-0.5">
            {parent.email} • Plan:{' '}
            <strong className="text-emerald-300">
              {parent.subscriptionStatus === 'active'
                ? `Active (${price.combined})`
                : `Trial Preview (${price.combined})`}
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {parent.subscriptionStatus !== 'active' && (
            <button
              type="button"
              onClick={() => navigate('pricing')}
              className="btn-playful rounded-xl bg-amber-400 text-slate-950 px-4 py-2.5 text-sm font-extrabold cursor-pointer"
            >
              Upgrade Plan ({price.ngn})
            </button>
          )}
          {parent.role === 'owner' && (
            <button
              type="button"
              onClick={() => navigate('teacher_studio')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 text-sm font-extrabold cursor-pointer"
            >
              <Shield className="w-4 h-4" /> Teacher Studio
            </button>
          )}
          <button
            type="button"
            onClick={() => void signOut()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2.5 text-sm font-bold cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </section>

      {/* Child Profiles Manager */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">Your Child Profiles</h2>
            <p className="text-sm text-slate-600 font-medium">
              Only you can see your children’s profiles and learning progress.
            </p>
          </div>
          <button
            type="button"
            onClick={openNewChildForm}
            className="btn-playful inline-flex items-center gap-2 rounded-2xl bg-[#FF6B4A] text-white px-5 py-3 text-sm font-extrabold cursor-pointer"
          >
            <UserPlus className="w-4 h-4" /> Add Child Profile
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {childrenList.map((child) => {
            const band = AGE_BAND_INFO[child.ageBand];
            const isSelected = selectedChild?.id === child.id;
            return (
              <div
                key={child.id}
                className={`card-storybook rounded-3xl p-5 space-y-4 ${
                  isSelected ? 'border-teal-500 ring-2 ring-teal-100' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => selectChild(child.id)}
                    className="flex items-center gap-3 text-left cursor-pointer"
                  >
                    <span className="w-14 h-14 rounded-2xl bg-amber-100 flex items-center justify-center text-3xl">
                      {child.avatarEmoji}
                    </span>
                    <div>
                      <h3 className="font-display text-xl font-bold text-slate-900">{child.nickname}</h3>
                      <p className="text-xs font-extrabold text-teal-700">
                        {band.name} ({band.ages})
                      </p>
                      <p className="text-xs font-semibold text-slate-500">
                        {CURRICULUM_LABELS[child.curriculum]} • {child.classLevel}
                      </p>
                    </div>
                  </button>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => openEditChildForm(child)}
                      className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                      aria-label={`Edit ${child.nickname}`}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    {childrenList.length > 1 && (
                      <button
                        type="button"
                        onClick={() => void deleteChild(child.id)}
                        className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                        aria-label={`Remove ${child.nickname}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="inline-flex items-center gap-1 text-sm font-extrabold text-amber-800">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-500" /> {child.stars} stars
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      selectChild(child.id);
                      navigate('child_home');
                    }}
                    className="btn-playful rounded-xl bg-teal-600 text-white px-4 py-2 text-xs font-extrabold cursor-pointer"
                  >
                    Open Learning World →
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Add/Edit Child Modal Form */}
        {showChildForm && (
          <form
            onSubmit={handleSaveChild}
            className="card-storybook rounded-3xl p-6 border-teal-300 bg-teal-50/40 space-y-4 animate-pop-in"
          >
            <h3 className="font-display text-xl font-bold">
              {editingChildId ? 'Edit Child Profile' : 'Add New Child Profile (Privacy-First)'}
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">
                  Child Nickname
                </label>
                <input
                  type="text"
                  required
                  maxLength={24}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="e.g. Chidi"
                  className="w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 font-semibold text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">
                  Age Band
                </label>
                <select
                  value={ageBand}
                  onChange={(e) => setAgeBand(e.target.value as AgeBand)}
                  className="w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 font-semibold text-sm"
                >
                  <option value="3-5">🌱 Little Explorers (3–5)</option>
                  <option value="6-8">⚡ Bright Sparks (6–8)</option>
                  <option value="9-10">🚀 Young Achievers (9–10)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">
                  Curriculum
                </label>
                <select
                  value={curriculum}
                  onChange={(e) => setCurriculum(e.target.value as Curriculum)}
                  className="w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 font-semibold text-sm"
                >
                  <option value="both">🌍 Nigerian & British</option>
                  <option value="nigerian">🇳🇬 Nigerian Curriculum</option>
                  <option value="british">🇬🇧 British Curriculum</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">
                  Class / School Year
                </label>
                <select
                  value={classLevel}
                  onChange={(e) => setClassLevel(e.target.value)}
                  className="w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 font-semibold text-sm"
                >
                  {classOptions.map((cl) => (
                    <option key={cl} value={cl}>
                      {cl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="block text-xs font-extrabold uppercase text-slate-600 mb-1.5">
                Pick Friendly Avatar
              </span>
              <div className="flex flex-wrap gap-2">
                {CHILD_AVATARS.map((av) => (
                  <button
                    key={av}
                    type="button"
                    onClick={() => setAvatarEmoji(av)}
                    className={`w-11 h-11 rounded-xl text-2xl border-2 cursor-pointer ${
                      avatarEmoji === av ? 'bg-amber-200 border-[#FF6B4A]' : 'bg-white border-slate-200'
                    }`}
                  >
                    {av}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="btn-playful inline-flex items-center gap-1.5 rounded-xl bg-teal-600 text-white px-5 py-2.5 text-sm font-extrabold cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Save Profile
              </button>
              <button
                type="button"
                onClick={() => setShowChildForm(false)}
                className="rounded-xl bg-white border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Selected Child Learning Progress Report */}
      {selectedChild && (
        <section className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 card-storybook rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-6 h-6 text-teal-600" />
                <h2 className="font-display text-2xl font-bold">
                  Progress Report: {selectedChild.nickname} {selectedChild.avatarEmoji}
                </h2>
              </div>
              <span className="text-xs font-extrabold bg-amber-100 text-amber-900 px-3 py-1 rounded-full">
                {childRecords.length} Activities Completed
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-2">
                <h3 className="font-extrabold text-sm text-emerald-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Strengths (75%+)
                </h3>
                {strengths.length > 0 ? (
                  <ul className="space-y-1 text-sm font-bold text-emerald-950">
                    {strengths.map((s) => (
                      <li key={s.subject}>
                        • {s.subject} ({s.pct}% avg across {s.count} activity)
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-emerald-800">
                    Complete a few lessons or quizzes to spotlight {selectedChild.nickname}’s strongest subjects!
                  </p>
                )}
              </div>

              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-2">
                <h3 className="font-extrabold text-sm text-amber-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" /> Gentle Practice Suggestions
                </h3>
                {practiceAreas.length > 0 ? (
                  <ul className="space-y-1 text-sm font-bold text-amber-950">
                    {practiceAreas.map((s) => (
                      <li key={s.subject}>
                        • {s.subject} ({s.pct}% — great to revisit together!)
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-amber-800">
                    Awesome! Try exploring a new topic in My Learning World or Story Corner next!
                  </p>
                )}
              </div>
            </div>

            <div>
              <h3 className="font-extrabold text-xs uppercase text-slate-500 mb-2">
                Recent Learning Activity
              </h3>
              {childRecords.length === 0 ? (
                <p className="text-sm text-slate-500">No activities completed yet for {selectedChild.nickname}.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {childRecords.slice(0, 6).map((rec) => (
                    <div key={rec.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                      <div>
                        <p className="font-bold text-slate-900">{rec.contentTitle}</p>
                        <p className="text-xs text-slate-500">
                          {rec.subject} • {rec.topic}
                        </p>
                      </div>
                      <span className="font-extrabold text-teal-700 shrink-0">
                        {rec.score}/{rec.maxScore} (+{rec.starsEarned}⭐)
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Voice & Accessibility Settings */}
          <div className="card-storybook rounded-3xl p-6 space-y-5">
            <div className="flex items-center gap-2">
              <Volume2 className="w-5 h-5 text-sky-600" />
              <h2 className="font-display text-xl font-bold">Voice & Accessibility</h2>
            </div>

            <div className="space-y-4 text-sm">
              <label className="flex items-center justify-between gap-2 font-bold">
                <span>Enable Read-Aloud</span>
                <input
                  type="checkbox"
                  checked={prefs.readAloudEnabled}
                  onChange={(e) => updatePrefs({ readAloudEnabled: e.target.checked })}
                  className="w-5 h-5 accent-[#FF6B4A]"
                />
              </label>

              <label className="flex items-center justify-between gap-2 font-bold">
                <span>Calm / Reduced Motion</span>
                <input
                  type="checkbox"
                  checked={prefs.reducedMotion}
                  onChange={(e) => updatePrefs({ reducedMotion: e.target.checked })}
                  className="w-5 h-5 accent-[#FF6B4A]"
                />
              </label>

              <div>
                <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">
                  Reading Speed: {prefs.speechRate.toFixed(2)}x
                </label>
                <input
                  type="range"
                  min={0.7}
                  max={1.2}
                  step={0.05}
                  value={prefs.speechRate}
                  onChange={(e) => updatePrefs({ speechRate: Number(e.target.value) })}
                  className="w-full accent-teal-600"
                />
              </div>

              {voices.length > 0 && (
                <div>
                  <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">
                    Preferred Device Voice
                  </label>
                  <select
                    value={prefs.voiceURI}
                    onChange={(e) => updatePrefs({ voiceURI: e.target.value })}
                    className="w-full rounded-xl border-2 border-slate-200 px-3 py-2 text-xs font-semibold bg-white"
                  >
                    <option value="">Browser Default Voice</option>
                    {voices.slice(0, 20).map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
