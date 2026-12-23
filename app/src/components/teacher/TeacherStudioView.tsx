import React, { useMemo, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  Eye,
  FileSpreadsheet,
  Film,
  Image as ImageIcon,
  Layers,
  Lock,
  Music,
  Plus,
  RotateCcw,
  Search,
  Shield,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ALL_SUBJECTS,
  BRITISH_YEARS,
  CURRICULUM_LABELS,
  NIGERIAN_CLASSES,
} from '../../data/curriculumMeta';
import type {
  AgeBand,
  ContentType,
  Curriculum,
  Difficulty,
  LearningItem,
  PublicationStatus,
  QuizQuestion,
} from '../../types/models';
import {
  exportContentToCSV,
  filterLearningContent,
  parseContentJSONImport,
  sanitizePlainText,
  validateLearningItem,
} from '../../utils/contentFilter';
import { PlayZoneGameRunner } from '../playzone/PlayZoneView';

type StudioTab = 'dashboard' | 'library' | 'editor' | 'import_export' | 'curriculum';

const CONTENT_TYPES: { value: ContentType; label: string }[] = [
  { value: 'lesson', label: '📖 Lesson (Slides / Video + Assessment)' },
  { value: 'quiz', label: '🎯 Multiple-Choice Quiz' },
  { value: 'true_false', label: '✅ True or False' },
  { value: 'unscramble', label: '🔀 Word Unscramble' },
  { value: 'matching', label: '🧩 Matching Activity' },
  { value: 'riddle', label: '🤔 Riddles' },
  { value: 'joke', label: '😄 Jokes' },
  { value: 'story', label: '📚 Illustrated Story' },
  { value: 'audio', label: '🎵 Audio / Lullaby' },
  { value: 'tracing', label: '✏️ Tracing Activity' },
  { value: 'common_entrance', label: '🎓 Common Entrance Mock Exam' },
  { value: 'topic_collection', label: '🗂️ Topic Collection' },
];

function createBlankDraft(): LearningItem {
  return {
    id: `custom-${Date.now()}`,
    title: '',
    subtitle: '',
    emoji: '🌟',
    type: 'lesson',
    curriculum: 'both',
    ageBands: ['6-8'],
    classLevels: ['Primary 2', 'Year 2'],
    term: 'Term 1',
    subject: 'English Language',
    topic: '',
    subtopic: '',
    difficulty: 'beginner',
    learningObjective: '',
    instructions: 'Read carefully or tap Listen, then answer the questions!',
    tags: [],
    status: 'draft',
    imageUrl: '',
    altText: '',
    audioUrl: '',
    videoUrl: '',
    transcript: '',
    rightsNote: 'Original Tehilah EduFun content',
    updatedAt: new Date().toISOString(),
    lessonSlides: [
      {
        heading: 'Introduction',
        body: '',
        visualEmoji: '✨',
        example: '',
      },
    ],
    questions: [
      {
        id: `q-${Date.now()}`,
        prompt: '',
        options: ['', '', '', ''],
        correctIndex: 0,
        explanation: '',
      },
    ],
  };
}

export const TeacherStudioView: React.FC = () => {
  const {
    backendMode,
    parent,
    signInOwnerDemo,
    navigate,
    learningItems,
    upsertLearningItem,
    deleteLearningItem,
    duplicateLearningItem,
    bulkImportItems,
    resetDemoContent,
    auditLogs,
  } = useApp();

  const [tab, setTab] = useState<StudioTab>('library');
  const [search, setSearch] = useState('');
  const [filterCurriculum, setFilterCurriculum] = useState<Curriculum | 'all'>('all');
  const [filterAge, setFilterAge] = useState<AgeBand | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<PublicationStatus | 'all'>('all');
  const [filterType, setFilterType] = useState<ContentType | 'all'>('all');

  // Editor state
  const [draft, setDraft] = useState<LearningItem>(() => createBlankDraft());
  const [tagsText, setTagsText] = useState('');
  const [storyParagraphsText, setStoryParagraphsText] = useState('');
  const [storyMoral, setStoryMoral] = useState('');
  const [audioLyricsText, setAudioLyricsText] = useState('');
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [saveToast, setSaveToast] = useState<string | null>(null);

  // Preview as Child modal
  const [previewItem, setPreviewItem] = useState<LearningItem | null>(null);

  // Import/Export state
  const [importText, setImportText] = useState('');
  const [importReport, setImportReport] = useState<{ imported: number; errors: string[] } | null>(null);

  const isOwner = parent?.role === 'owner';

  const filteredLibrary = useMemo(
    () =>
      filterLearningContent(learningItems, {
        search,
        curriculum: filterCurriculum,
        ageBand: filterAge,
        status: filterStatus,
        type: filterType,
      }),
    [learningItems, search, filterCurriculum, filterAge, filterStatus, filterType]
  );

  const stats = useMemo(() => {
    const published = learningItems.filter((i) => i.status === 'published').length;
    const drafts = learningItems.filter((i) => i.status === 'draft').length;
    const archived = learningItems.filter((i) => i.status === 'archived').length;
    const nigerian = learningItems.filter((i) => i.curriculum === 'nigerian' || i.curriculum === 'both').length;
    const british = learningItems.filter((i) => i.curriculum === 'british' || i.curriculum === 'both').length;
    return { total: learningItems.length, published, drafts, archived, nigerian, british };
  }, [learningItems]);

  /* =========================================================================
   * PRIVATE OWNER GATE (NO PUBLIC ADMIN REGISTRATION!)
   * ========================================================================= */
  if (!isOwner) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 space-y-6 animate-pop-in">
        <div className="card-storybook rounded-3xl p-7 sm:p-9 text-center space-y-5 border-indigo-200">
          <div className="w-16 h-16 rounded-3xl bg-indigo-100 text-indigo-700 flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="font-display text-3xl font-bold text-slate-900">
            Teacher Studio — Owner Only
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
            Teacher Studio is the private content management console reserved exclusively for the Tehilah EduFun owner/administrator. There is no public admin signup.
          </p>

          {backendMode === 'supabase' ? (
            <div className="space-y-4">
              <div className="rounded-2xl bg-indigo-50 border border-indigo-200 p-4 text-xs font-semibold text-indigo-950 text-left">
                <strong>Production Security Active:</strong> Sign in with your verified owner account listed in Supabase <code className="bg-white px-1 rounded">public.admin_users</code>. All content writes are enforced by PostgreSQL Row Level Security.
              </div>
              <button
                type="button"
                onClick={() => navigate('parent_auth')}
                className="btn-playful w-full rounded-2xl bg-indigo-600 text-white py-3.5 font-extrabold cursor-pointer"
              >
                Sign In with Owner Credentials
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 text-xs font-semibold text-amber-950 text-left">
                <strong>Local Demo Preview:</strong> Supabase is not configured in this environment yet. You can preview the full Teacher Studio locally — any lessons, quizzes, videos, or stories you create will save in your browser and appear live in the child app!
              </div>
              <button
                type="button"
                onClick={signInOwnerDemo}
                className="btn-playful w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 text-white py-3.5 font-extrabold cursor-pointer"
              >
                <Shield className="w-5 h-5" /> Enter Teacher Studio (Local Demo Owner)
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => navigate('child_home')}
            className="text-sm font-bold text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            ← Return to Child Learning World
          </button>
        </div>
      </div>
    );
  }

  /* =========================================================================
   * OWNER TEACHER STUDIO INTERFACE
   * ========================================================================= */

  const startCreate = () => {
    const fresh = createBlankDraft();
    setDraft(fresh);
    setTagsText('');
    setStoryParagraphsText('');
    setStoryMoral('');
    setAudioLyricsText('');
    setFormErrors([]);
    setTab('editor');
  };

  const startEdit = (item: LearningItem) => {
    setDraft(JSON.parse(JSON.stringify(item)) as LearningItem);
    setTagsText(item.tags.join(', '));
    setStoryParagraphsText(item.story?.paragraphs.join('\n\n') ?? '');
    setStoryMoral(item.story?.moral ?? '');
    setAudioLyricsText(item.audioTrack?.lyrics.join('\n') ?? '');
    setFormErrors([]);
    setTab('editor');
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'imageUrl' | 'audioUrl' | 'videoUrl'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Use object URL for large media (videos/audio) or data URL for small images in demo mode
    if (field === 'imageUrl' && file.size < 1_500_000) {
      const reader = new FileReader();
      reader.onload = () => {
        setDraft((prev) => ({ ...prev, imageUrl: String(reader.result || '') }));
      };
      reader.readAsDataURL(file);
    } else {
      const url = URL.createObjectURL(file);
      setDraft((prev) => ({ ...prev, [field]: url }));
    }
  };

  const toggleAgeBand = (band: AgeBand) => {
    setDraft((prev) => ({
      ...prev,
      ageBands: prev.ageBands.includes(band)
        ? prev.ageBands.filter((b) => b !== band)
        : [...prev.ageBands, band],
    }));
  };

  const toggleClassLevel = (cl: string) => {
    setDraft((prev) => ({
      ...prev,
      classLevels: prev.classLevels.includes(cl)
        ? prev.classLevels.filter((x) => x !== cl)
        : [...prev.classLevels, cl],
    }));
  };

  const handleSaveContent = async (publishNow?: boolean) => {
    const cleanedQuestions = (draft.questions ?? []).filter((q) => q.prompt.trim().length > 0);
    const cleanedSlides = (draft.lessonSlides ?? []).filter(
      (s) => s.heading.trim().length > 0 || s.body.trim().length > 0
    );

    const prepared: LearningItem = {
      ...draft,
      title: sanitizePlainText(draft.title),
      subtitle: draft.subtitle ? sanitizePlainText(draft.subtitle) : undefined,
      topic: sanitizePlainText(draft.topic),
      learningObjective: sanitizePlainText(draft.learningObjective),
      instructions: sanitizePlainText(draft.instructions),
      status: publishNow ? 'published' : draft.status,
      tags: tagsText
        .split(',')
        .map((t) => sanitizePlainText(t))
        .filter(Boolean),
      lessonSlides: cleanedSlides.length > 0 ? cleanedSlides : undefined,
      questions: cleanedQuestions.length > 0 ? cleanedQuestions : undefined,
      story:
        draft.type === 'story'
          ? {
              category: draft.story?.category ?? 'Educational',
              authorNote: 'Created in Tehilah EduFun Teacher Studio',
              moral: sanitizePlainText(storyMoral || 'Always stay curious and kind.'),
              coverEmoji: draft.emoji || '📖',
              paragraphs: storyParagraphsText
                .split(/\n+/)
                .map((p) => sanitizePlainText(p))
                .filter(Boolean),
              comprehension: cleanedQuestions,
            }
          : draft.story,
      audioTrack:
        draft.type === 'audio'
          ? {
              category: draft.audioTrack?.category ?? 'Educational Song',
              bpm: 96,
              isBedtime: draft.audioTrack?.isBedtime ?? false,
              lyrics: audioLyricsText
                .split('\n')
                .map((l) => sanitizePlainText(l))
                .filter(Boolean),
              melody: draft.audioTrack?.melody ?? [
                { freq: 261.63, duration: 0.4 },
                { freq: 329.63, duration: 0.4 },
                { freq: 392.0, duration: 0.4 },
                { freq: 523.25, duration: 0.7 },
              ],
            }
          : draft.audioTrack,
    };

    const validation = validateLearningItem(prepared);
    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }

    setFormErrors([]);
    await upsertLearningItem(prepared);
    setSaveToast(
      prepared.status === 'published'
        ? `Published "${prepared.title}"! It is now live in the children’s app!`
        : `Saved "${prepared.title}" as ${prepared.status}.`
    );
    window.setTimeout(() => setSaveToast(null), 4000);
    setTab('library');
  };

  const handleTogglePublish = async (item: LearningItem) => {
    await upsertLearningItem({
      ...item,
      status: item.status === 'published' ? 'draft' : 'published',
    });
  };

  const handleArchive = async (item: LearningItem) => {
    await upsertLearningItem({ ...item, status: 'archived' });
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRunImport = async () => {
    const res = parseContentJSONImport(importText);
    if (res.items.length > 0) {
      await bulkImportItems(res.items);
    }
    setImportReport({ imported: res.items.length, errors: res.errors });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8 space-y-6 animate-pop-in">
      {/* Studio Header */}
      <section className="rounded-3xl bg-gradient-to-r from-indigo-950 via-slate-900 to-teal-950 text-white p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold">
              <Shield className="w-3.5 h-3.5" /> Private Owner Teacher Studio
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 text-indigo-100 text-xs font-bold">
              {backendMode === 'supabase' ? '☁️ Supabase Cloud Live' : '🧪 Local Demo Storage'}
            </span>
          </div>
          <h1 className="font-display text-3xl font-bold mt-2">
            Tehilah EduFun Content Studio
          </h1>
          <p className="text-sm text-indigo-200 mt-0.5">
            Create, edit, upload video/audio lessons, preview as a child, and publish live — zero code edits required!
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={startCreate}
            className="btn-playful inline-flex items-center gap-2 rounded-2xl bg-[#FF6B4A] text-white px-5 py-3 text-sm font-extrabold cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Create New Content
          </button>
          <button
            type="button"
            onClick={() => navigate('child_home')}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white px-4 py-3 text-sm font-bold cursor-pointer"
          >
            <Eye className="w-4 h-4" /> View Child App
          </button>
        </div>
      </section>

      {saveToast && (
        <div className="rounded-2xl bg-emerald-100 border-2 border-emerald-400 px-5 py-3 text-sm font-extrabold text-emerald-950 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-700" />
          {saveToast}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 bg-white border-2 border-[#F1E7D5] rounded-2xl p-2">
        {(
          [
            ['dashboard', '📊 Stats Dashboard'],
            ['library', `📚 Content Library (${learningItems.length})`],
            ['editor', '✏️ Create / Edit Content'],
            ['import_export', '📥 Import / Export CSV & JSON'],
            ['curriculum', '🌍 Curriculum & Audit Log'],
          ] as [StudioTab, string][]
        ).map(([t, label]) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 rounded-xl text-sm font-extrabold cursor-pointer transition ${
              tab === t ? 'bg-indigo-600 text-white' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* =====================================================================
       * TAB 1: STATS DASHBOARD
       * =================================================================== */}
      {tab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'Total Items', value: stats.total, cls: 'bg-white border-slate-200' },
              { label: 'Published Live', value: stats.published, cls: 'bg-emerald-50 border-emerald-200 text-emerald-900' },
              { label: 'Drafts', value: stats.drafts, cls: 'bg-amber-50 border-amber-200 text-amber-900' },
              { label: 'Archived', value: stats.archived, cls: 'bg-slate-100 border-slate-300 text-slate-700' },
              { label: '🇳🇬 Nigerian Tagged', value: stats.nigerian, cls: 'bg-green-50 border-green-200 text-green-900' },
              { label: '🇬🇧 British Tagged', value: stats.british, cls: 'bg-sky-50 border-sky-200 text-sky-900' },
            ].map((s) => (
              <div key={s.label} className={`rounded-2xl border-2 p-4 text-center ${s.cls}`}>
                <div className="font-display text-3xl font-bold">{s.value}</div>
                <div className="text-xs font-extrabold mt-1">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="card-storybook rounded-3xl p-6 space-y-3">
            <h2 className="font-display text-xl font-bold">Content Breakdown by Age Band</h2>
            <div className="grid sm:grid-cols-3 gap-4">
              {(['3-5', '6-8', '9-10'] as AgeBand[]).map((b) => {
                const count = learningItems.filter((i) => i.ageBands.includes(b)).length;
                return (
                  <div key={b} className="rounded-2xl bg-[#FFFBF2] border border-amber-200 p-4">
                    <p className="text-xs font-extrabold uppercase text-slate-500">Ages {b}</p>
                    <p className="font-display text-3xl font-bold text-slate-900 mt-1">{count} items</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
       * TAB 2: CONTENT LIBRARY (SEARCH, FILTER, PUBLISH, DUPLICATE, PREVIEW)
       * =================================================================== */}
      {tab === 'library' && (
        <div className="space-y-4">
          <div className="bg-white border-2 border-[#F1E7D5] rounded-2xl p-4 grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, topic, tag..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border-2 border-slate-200 text-sm font-semibold"
              />
            </div>
            <select
              value={filterCurriculum}
              onChange={(e) => setFilterCurriculum(e.target.value as Curriculum | 'all')}
              className="rounded-xl border-2 border-slate-200 px-3 py-2 text-sm font-bold bg-white"
            >
              <option value="all">All Curricula</option>
              <option value="nigerian">🇳🇬 Nigerian</option>
              <option value="british">🇬🇧 British</option>
              <option value="both">🌍 Both</option>
            </select>
            <select
              value={filterAge}
              onChange={(e) => setFilterAge(e.target.value as AgeBand | 'all')}
              className="rounded-xl border-2 border-slate-200 px-3 py-2 text-sm font-bold bg-white"
            >
              <option value="all">All Age Bands</option>
              <option value="3-5">Ages 3–5</option>
              <option value="6-8">Ages 6–8</option>
              <option value="9-10">Ages 9–10</option>
            </select>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as ContentType | 'all')}
              className="rounded-xl border-2 border-slate-200 px-3 py-2 text-sm font-bold bg-white"
            >
              <option value="all">All Types</option>
              {CONTENT_TYPES.map((ct) => (
                <option key={ct.value} value={ct.value}>
                  {ct.label}
                </option>
              ))}
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as PublicationStatus | 'all')}
              className="rounded-xl border-2 border-slate-200 px-3 py-2 text-sm font-bold bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div className="space-y-3">
            {filteredLibrary.map((item) => (
              <div
                key={item.id}
                className="bg-white border-2 border-[#F1E7D5] rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <span className="text-3xl shrink-0">{item.emoji}</span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg font-bold text-slate-900">{item.title}</h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase ${
                          item.status === 'published'
                            ? 'bg-emerald-100 text-emerald-800'
                            : item.status === 'draft'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {item.status}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 text-[11px] font-bold">
                        {item.type}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-500 mt-1">
                      {CURRICULUM_LABELS[item.curriculum]} • Ages {item.ageBands.join(', ')} • {item.subject} / {item.topic}
                      {item.videoUrl ? ' • 🎬 Video attached' : ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-50 text-sky-900 hover:bg-sky-100 text-xs font-extrabold cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> Preview as Child
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 hover:bg-slate-200 text-xs font-extrabold cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleTogglePublish(item)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
                      item.status === 'published'
                        ? 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                        : 'bg-emerald-600 text-white hover:bg-emerald-700'
                    }`}
                  >
                    {item.status === 'published' ? 'Unpublish' : 'Publish Live'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void duplicateLearningItem(item.id)}
                    className="p-2 rounded-xl bg-slate-50 hover:bg-slate-200 text-slate-600 cursor-pointer"
                    title="Duplicate"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleArchive(item)}
                    className="p-2 rounded-xl bg-slate-50 hover:bg-slate-200 text-slate-600 cursor-pointer"
                    title="Archive"
                  >
                    <Archive className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteLearningItem(item.id)}
                    className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
       * TAB 3: CONTENT CREATION & EDITING FORM (NO CODE NEEDED!)
       * =================================================================== */}
      {tab === 'editor' && (
        <div className="card-storybook rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-bold">
              {learningItems.some((i) => i.id === draft.id) ? 'Edit Learning Content' : 'Create New Learning Content'}
            </h2>
            <button
              type="button"
              onClick={() => setPreviewItem(draft)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-100 text-sky-900 px-4 py-2 text-xs font-extrabold cursor-pointer"
            >
              <Eye className="w-4 h-4" /> Live Child Preview
            </button>
          </div>

          {formErrors.length > 0 && (
            <div className="rounded-2xl bg-rose-50 border-2 border-rose-300 p-4 text-sm font-bold text-rose-800 space-y-1">
              <p>Please fix the following before saving:</p>
              <ul className="list-disc pl-5 text-xs">
                {formErrors.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Core Metadata */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">Title *</label>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="e.g. Jolly Phonics Group 2 or Primary 5 Fractions"
                className="w-full rounded-xl border-2 border-slate-200 px-3.5 py-2.5 font-semibold text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">Emoji Icon</label>
              <input
                type="text"
                value={draft.emoji}
                onChange={(e) => setDraft({ ...draft, emoji: e.target.value })}
                className="w-full rounded-xl border-2 border-slate-200 px-3.5 py-2.5 font-semibold text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">Content Type *</label>
              <select
                value={draft.type}
                onChange={(e) => setDraft({ ...draft, type: e.target.value as ContentType })}
                className="w-full rounded-xl border-2 border-slate-200 px-3 py-2.5 font-bold text-sm bg-white"
              >
                {CONTENT_TYPES.map((ct) => (
                  <option key={ct.value} value={ct.value}>
                    {ct.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">Curriculum *</label>
              <select
                value={draft.curriculum}
                onChange={(e) => setDraft({ ...draft, curriculum: e.target.value as Curriculum })}
                className="w-full rounded-xl border-2 border-slate-200 px-3 py-2.5 font-bold text-sm bg-white"
              >
                <option value="both">🌍 Both (Nigerian & British)</option>
                <option value="nigerian">🇳🇬 Nigerian Curriculum</option>
                <option value="british">🇬🇧 British Curriculum</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">Subject *</label>
              <select
                value={draft.subject}
                onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
                className="w-full rounded-xl border-2 border-slate-200 px-3 py-2.5 font-bold text-sm bg-white"
              >
                {ALL_SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">Topic *</label>
              <input
                type="text"
                value={draft.topic}
                onChange={(e) => setDraft({ ...draft, topic: e.target.value })}
                placeholder="e.g. CVC Words / Fractions / Water Cycle"
                className="w-full rounded-xl border-2 border-slate-200 px-3.5 py-2.5 font-semibold text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">Difficulty</label>
              <select
                value={draft.difficulty}
                onChange={(e) => setDraft({ ...draft, difficulty: e.target.value as Difficulty })}
                className="w-full rounded-xl border-2 border-slate-200 px-3 py-2.5 font-bold text-sm bg-white"
              >
                <option value="beginner">Beginner</option>
                <option value="developing">Developing</option>
                <option value="confident">Confident</option>
                <option value="challenge">Challenge / Exam</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">Publication Status</label>
              <select
                value={draft.status}
                onChange={(e) => setDraft({ ...draft, status: e.target.value as PublicationStatus })}
                className="w-full rounded-xl border-2 border-slate-200 px-3 py-2.5 font-bold text-sm bg-white"
              >
                <option value="draft">Draft (Hidden from kids)</option>
                <option value="published">Published (Live for kids)</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          {/* Target Age Bands & Class Levels */}
          <div className="grid md:grid-cols-2 gap-4 bg-[#FFFBF2] border border-amber-200 rounded-2xl p-4">
            <div>
              <span className="block text-xs font-extrabold uppercase text-slate-600 mb-2">
                Target Age Bands *
              </span>
              <div className="flex flex-wrap gap-2">
                {(['3-5', '6-8', '9-10'] as AgeBand[]).map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => toggleAgeBand(b)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 cursor-pointer ${
                      draft.ageBands.includes(b)
                        ? 'bg-[#FF6B4A] text-white border-[#FF6B4A]'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    Ages {b}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-extrabold uppercase text-slate-600 mb-2">
                Nigerian & British Class/Year Mapping
              </span>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                {[...NIGERIAN_CLASSES, ...BRITISH_YEARS].map((cl) => (
                  <button
                    key={cl}
                    type="button"
                    onClick={() => toggleClassLevel(cl)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      draft.classLevels.includes(cl)
                        ? 'bg-teal-600 text-white border-teal-600'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {cl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Learning Objective, Instructions, Tags */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">
                Learning Objective
              </label>
              <textarea
                rows={2}
                value={draft.learningObjective}
                onChange={(e) => setDraft({ ...draft, learningObjective: e.target.value })}
                placeholder="What will the child be able to do after completing this?"
                className="w-full rounded-xl border-2 border-slate-200 p-3 text-sm font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">
                Child Instructions & Tags (comma-separated)
              </label>
              <input
                type="text"
                value={draft.instructions}
                onChange={(e) => setDraft({ ...draft, instructions: e.target.value })}
                placeholder="Clear, warm child-friendly instructions"
                className="w-full rounded-xl border-2 border-slate-200 px-3 py-2 text-sm font-medium mb-2"
              />
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="Tags: phonics, fractions, term 1"
                className="w-full rounded-xl border-2 border-slate-200 px-3 py-2 text-xs font-semibold"
              />
            </div>
          </div>

          {/* Media Uploads: Image, Audio, and Video Lesson */}
          <div className="rounded-2xl bg-slate-50 border-2 border-slate-200 p-4 space-y-4">
            <h3 className="font-display text-lg font-bold text-slate-900">
              Media Attachments (Image, Audio & Video Lesson Upload)
            </h3>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase text-slate-600">
                  <ImageIcon className="w-4 h-4 text-sky-600" /> Picture / Illustration
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, 'imageUrl')}
                  className="text-xs w-full"
                />
                <input
                  type="text"
                  value={draft.altText ?? ''}
                  onChange={(e) => setDraft({ ...draft, altText: e.target.value })}
                  placeholder="Accessibility Alt Text (required if image added)"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
                />
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase text-slate-600">
                  <Music className="w-4 h-4 text-indigo-600" /> Audio Track / Voiceover
                </label>
                <input
                  type="file"
                  accept="audio/*"
                  onChange={(e) => handleFileUpload(e, 'audioUrl')}
                  className="text-xs w-full"
                />
                <input
                  type="url"
                  value={draft.audioUrl ?? ''}
                  onChange={(e) => setDraft({ ...draft, audioUrl: e.target.value })}
                  placeholder="Or paste hosted MP3/WAV URL"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
                />
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase text-slate-600">
                  <Film className="w-4 h-4 text-rose-600" /> Video Lesson Upload
                </label>
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => handleFileUpload(e, 'videoUrl')}
                  className="text-xs w-full"
                />
                <input
                  type="url"
                  value={draft.videoUrl ?? ''}
                  onChange={(e) => setDraft({ ...draft, videoUrl: e.target.value })}
                  placeholder="Or paste MP4/WebM video lesson URL"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
                />
              </div>
            </div>
          </div>

          {/* Type-specific builders: Lesson Slides, Story, Audio Lyrics, Questions */}
          {draft.type === 'lesson' && (
            <div className="space-y-3 rounded-2xl border-2 border-amber-200 bg-amber-50/40 p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold">Lesson Teaching Slides</h3>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      lessonSlides: [
                        ...(draft.lessonSlides ?? []),
                        { heading: '', body: '', visualEmoji: '⭐', example: '' },
                      ],
                    })
                  }
                  className="px-3 py-1.5 rounded-xl bg-amber-200 text-amber-950 text-xs font-extrabold cursor-pointer"
                >
                  + Add Slide
                </button>
              </div>
              {(draft.lessonSlides ?? []).map((slide, sIdx) => (
                <div key={sIdx} className="rounded-xl bg-white border border-amber-200 p-3 space-y-2">
                  <div className="grid sm:grid-cols-4 gap-2">
                    <input
                      type="text"
                      value={slide.heading}
                      onChange={(e) => {
                        const next = [...(draft.lessonSlides ?? [])];
                        next[sIdx] = { ...slide, heading: e.target.value };
                        setDraft({ ...draft, lessonSlides: next });
                      }}
                      placeholder={`Slide ${sIdx + 1} Heading`}
                      className="sm:col-span-3 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-bold"
                    />
                    <input
                      type="text"
                      value={slide.visualEmoji ?? ''}
                      onChange={(e) => {
                        const next = [...(draft.lessonSlides ?? [])];
                        next[sIdx] = { ...slide, visualEmoji: e.target.value };
                        setDraft({ ...draft, lessonSlides: next });
                      }}
                      placeholder="Emoji"
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={slide.body}
                    onChange={(e) => {
                      const next = [...(draft.lessonSlides ?? [])];
                      next[sIdx] = { ...slide, body: e.target.value };
                      setDraft({ ...draft, lessonSlides: next });
                    }}
                    placeholder="Teaching explanation / Jolly Phonics storyline..."
                    className="w-full rounded-lg border border-slate-200 p-2 text-sm"
                  />
                  <input
                    type="text"
                    value={slide.example ?? ''}
                    onChange={(e) => {
                      const next = [...(draft.lessonSlides ?? [])];
                      next[sIdx] = { ...slide, example: e.target.value };
                      setDraft({ ...draft, lessonSlides: next });
                    }}
                    placeholder="Worked example (optional)"
                    className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>
          )}

          {draft.type === 'story' && (
            <div className="space-y-3 rounded-2xl border-2 border-rose-200 bg-rose-50/40 p-4">
              <h3 className="font-display text-lg font-bold">Story Paragraphs & Moral</h3>
              <textarea
                rows={6}
                value={storyParagraphsText}
                onChange={(e) => setStoryParagraphsText(e.target.value)}
                placeholder="Write each story paragraph on a new line..."
                className="w-full rounded-xl border-2 border-slate-200 bg-white p-3 text-sm"
              />
              <input
                type="text"
                value={storyMoral}
                onChange={(e) => setStoryMoral(e.target.value)}
                placeholder="Story moral / lesson (e.g. Kindness makes everyone shine)"
                className="w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-sm font-semibold"
              />
            </div>
          )}

          {draft.type === 'audio' && (
            <div className="space-y-3 rounded-2xl border-2 border-indigo-200 bg-indigo-50/40 p-4">
              <h3 className="font-display text-lg font-bold">Song Lyrics & Captions</h3>
              <textarea
                rows={5}
                value={audioLyricsText}
                onChange={(e) => setAudioLyricsText(e.target.value)}
                placeholder="Enter sing-along lyrics (one line per verse line)..."
                className="w-full rounded-xl border-2 border-slate-200 bg-white p-3 text-sm"
              />
            </div>
          )}

          {/* Questions Builder (for Lessons, Quizzes, True/False, Stories, Common Entrance) */}
          <div className="space-y-3 rounded-2xl border-2 border-teal-200 bg-teal-50/40 p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">
                Questions & Answer Guide ({(draft.questions ?? []).length})
              </h3>
              <button
                type="button"
                onClick={() => {
                  const nextQ: QuizQuestion = {
                    id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                    prompt: '',
                    options: draft.type === 'true_false' ? ['True', 'False'] : ['', '', '', ''],
                    correctIndex: 0,
                    explanation: '',
                  };
                  setDraft({ ...draft, questions: [...(draft.questions ?? []), nextQ] });
                }}
                className="px-3 py-1.5 rounded-xl bg-teal-600 text-white text-xs font-extrabold cursor-pointer"
              >
                + Add Question
              </button>
            </div>

            {(draft.questions ?? []).map((q, qIdx) => (
              <div key={q.id} className="rounded-xl bg-white border border-teal-200 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-teal-800">Question {qIdx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        questions: (draft.questions ?? []).filter((_, i) => i !== qIdx),
                      })
                    }
                    className="text-xs font-bold text-rose-600 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
                <input
                  type="text"
                  value={q.prompt}
                  onChange={(e) => {
                    const next = [...(draft.questions ?? [])];
                    next[qIdx] = { ...q, prompt: e.target.value };
                    setDraft({ ...draft, questions: next });
                  }}
                  placeholder="Enter question text..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold"
                />
                <div className="grid sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIdx) => (
                    <div key={optIdx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`correct-${q.id}`}
                        checked={q.correctIndex === optIdx}
                        onChange={() => {
                          const next = [...(draft.questions ?? [])];
                          next[qIdx] = { ...q, correctIndex: optIdx };
                          setDraft({ ...draft, questions: next });
                        }}
                        title="Mark as correct answer"
                      />
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => {
                          const next = [...(draft.questions ?? [])];
                          const opts = [...q.options];
                          opts[optIdx] = e.target.value;
                          next[qIdx] = { ...q, options: opts };
                          setDraft({ ...draft, questions: next });
                        }}
                        placeholder={`Choice ${optIdx + 1}`}
                        className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold"
                      />
                    </div>
                  ))}
                </div>
                <input
                  type="text"
                  value={q.explanation}
                  onChange={(e) => {
                    const next = [...(draft.questions ?? [])];
                    next[qIdx] = { ...q, explanation: e.target.value };
                    setDraft({ ...draft, questions: next });
                  }}
                  placeholder="Helpful explanation / Answer Guide shown after answering..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setTab('library')}
              className="rounded-2xl bg-slate-100 text-slate-700 px-5 py-3 font-bold text-sm cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSaveContent(false)}
              className="btn-playful rounded-2xl bg-slate-900 text-white px-6 py-3 font-extrabold text-sm cursor-pointer"
            >
              Save ({draft.status})
            </button>
            <button
              type="button"
              onClick={() => void handleSaveContent(true)}
              className="btn-playful rounded-2xl bg-emerald-600 text-white px-6 py-3 font-extrabold text-sm cursor-pointer"
            >
              🚀 Save & Publish Live to Kids!
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
       * TAB 4: CSV / JSON IMPORT & EXPORT
       * =================================================================== */}
      {tab === 'import_export' && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card-storybook rounded-3xl p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold flex items-center gap-2">
              <Download className="w-6 h-6 text-teal-600" /> Backup & Export Content
            </h2>
            <p className="text-sm text-slate-600 font-medium">
              Always keep a safe copy of your entire Tehilah EduFun content library as JSON or spreadsheet-ready CSV.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  downloadFile(
                    JSON.stringify(learningItems, null, 2),
                    'tehilah-edufun-content-backup.json',
                    'application/json'
                  )
                }
                className="btn-playful inline-flex items-center gap-2 rounded-2xl bg-indigo-600 text-white px-5 py-3 text-sm font-extrabold cursor-pointer"
              >
                <Download className="w-4 h-4" /> Export Full JSON
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadFile(
                    exportContentToCSV(learningItems),
                    'tehilah-edufun-content.csv',
                    'text/csv'
                  )
                }
                className="btn-playful inline-flex items-center gap-2 rounded-2xl bg-teal-600 text-white px-5 py-3 text-sm font-extrabold cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" /> Export CSV
              </button>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={resetDemoContent}
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-rose-700 hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Restore Default Seed Content
              </button>
            </div>
          </div>

          <div className="card-storybook rounded-3xl p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold flex items-center gap-2">
              <Upload className="w-6 h-6 text-[#FF6B4A]" /> Bulk JSON Import (With Validation)
            </h2>
            <textarea
              rows={7}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder='Paste a JSON array of learning items (e.g. [{"title":"Primary 4 Quiz","type":"quiz","curriculum":"nigerian","ageBands":["9-10"],"subject":"Mathematics","topic":"Decimals","status":"published"}])'
              className="w-full rounded-2xl border-2 border-slate-200 p-3 font-mono text-xs"
            />
            <button
              type="button"
              onClick={() => void handleRunImport()}
              className="btn-playful rounded-2xl bg-[#FF6B4A] text-white px-6 py-3 text-sm font-extrabold cursor-pointer"
            >
              Validate & Import Content
            </button>
            {importReport && (
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 text-xs space-y-1">
                <p className="font-extrabold text-emerald-800">
                  Imported {importReport.imported} valid item(s).
                </p>
                {importReport.errors.length > 0 && (
                  <ul className="list-disc pl-4 text-rose-700 font-semibold">
                    {importReport.errors.map((e) => (
                      <li key={e}>{e}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
       * TAB 5: CURRICULUM STRUCTURE & AUDIT LOG
       * =================================================================== */}
      {tab === 'curriculum' && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card-storybook rounded-3xl p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold flex items-center gap-2">
              <Layers className="w-6 h-6 text-teal-600" /> Nigerian & British Class Taxonomy
            </h2>
            <div className="space-y-3">
              <div className="rounded-2xl bg-green-50 border border-green-200 p-4">
                <h3 className="font-extrabold text-green-950 text-sm">🇳🇬 Nigerian Curriculum</h3>
                <p className="text-xs text-green-800 mt-1">
                  Classes: {NIGERIAN_CLASSES.join(' • ')}
                </p>
                <p className="text-xs text-green-700 mt-1">Terms: Term 1, Term 2, Term 3</p>
              </div>
              <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4">
                <h3 className="font-extrabold text-sky-950 text-sm">🇬🇧 British Curriculum</h3>
                <p className="text-xs text-sky-800 mt-1">
                  Levels: {BRITISH_YEARS.join(' • ')}
                </p>
                <p className="text-xs text-sky-700 mt-1">Key Stages: EYFS, KS1 (Year 1–2), KS2 (Year 3–6)</p>
              </div>
            </div>
          </div>

          <div className="card-storybook rounded-3xl p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold">Recent Content Audit Log</h2>
            {auditLogs.length === 0 ? (
              <p className="text-sm text-slate-500">Create, edit, publish, or import items to see audit entries here.</p>
            ) : (
              <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                {auditLogs.map((log) => (
                  <div key={log.id} className="py-2 text-xs flex items-center justify-between gap-2">
                    <div>
                      <span className="uppercase font-extrabold text-indigo-700 mr-1.5">[{log.action}]</span>
                      <span className="font-bold text-slate-800">{log.itemTitle}</span>
                    </div>
                    <span className="text-slate-400 shrink-0">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
       * PREVIEW AS CHILD MODAL
       * =================================================================== */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Preview content as a child"
        >
          <div className="bg-[#FFFBF2] rounded-3xl max-w-3xl w-full p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto border-4 border-amber-300 shadow-2xl">
            <div className="flex items-center justify-between border-b border-amber-200 pb-3">
              <span className="px-3 py-1 rounded-full bg-amber-300 text-amber-950 text-xs font-extrabold">
                👀 Child Mode Live Preview (Scores not saved)
              </span>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="p-2 rounded-xl bg-white hover:bg-slate-100 cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <PlayZoneGameRunner
              game={previewItem}
              onComplete={() => {}}
              onExit={() => setPreviewItem(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
};
