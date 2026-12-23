import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { BADGE_DEFINITIONS } from '../data/curriculumMeta';
import { SEED_LESSONS } from '../data/seedLessons';
import { SEED_PLAYZONE } from '../data/seedPlayZone';
import { SEED_AUDIO_TRACKS, SEED_STORIES } from '../data/seedStoriesAndMusic';
import { speechService } from '../services/speechService';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient';
import type {
  ActivityRecord,
  AgeBand,
  AppView,
  AuditLogEntry,
  ChildProfile,
  Curriculum,
  LearningItem,
  ParentAccount,
} from '../types/models';

const STORAGE_KEYS = {
  CONTENT: 'tehilah_v2_content',
  CHILDREN: 'tehilah_v2_children',
  RECORDS: 'tehilah_v2_records',
  PARENT: 'tehilah_v2_parent',
  AUDIT: 'tehilah_v2_audit',
  PREFS: 'tehilah_v2_prefs',
};

const ALL_SEED_CONTENT: LearningItem[] = [
  ...SEED_LESSONS,
  ...SEED_PLAYZONE,
  ...SEED_STORIES,
  ...SEED_AUDIO_TRACKS,
];

const DEFAULT_DEMO_CHILDREN: ChildProfile[] = [
  {
    id: 'demo-child-1',
    parentId: 'demo-parent',
    nickname: 'Timi',
    avatarEmoji: '🦁',
    ageBand: '3-5',
    curriculum: 'both',
    classLevel: 'Nursery 2',
    stars: 4,
    unlockedBadgeIds: ['first-star'],
    createdAt: '2026-01-10T08:00:00Z',
  },
  {
    id: 'demo-child-2',
    parentId: 'demo-parent',
    nickname: 'Zara',
    avatarEmoji: '🦋',
    ageBand: '6-8',
    curriculum: 'both',
    classLevel: 'Primary 2',
    stars: 8,
    unlockedBadgeIds: ['first-star', 'phonics-explorer'],
    createdAt: '2026-01-10T08:05:00Z',
  },
  {
    id: 'demo-child-3',
    parentId: 'demo-parent',
    nickname: 'David',
    avatarEmoji: '🚀',
    ageBand: '9-10',
    curriculum: 'nigerian',
    classLevel: 'Primary 6',
    stars: 12,
    unlockedBadgeIds: ['first-star', 'math-whiz', 'ten-stars'],
    createdAt: '2026-01-10T08:10:00Z',
  },
];

function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface AccessibilityPrefs {
  reducedMotion: boolean;
  readAloudEnabled: boolean;
  speechRate: number;
  voiceURI: string;
}

interface AppContextValue {
  backendMode: 'supabase' | 'demo';
  view: AppView;
  navigate: (next: AppView) => void;
  parent: ParentAccount | null;
  childrenList: ChildProfile[];
  activeChild: ChildProfile | null;
  selectChild: (childId: string) => void;
  addChild: (input: {
    nickname: string;
    avatarEmoji: string;
    ageBand: AgeBand;
    curriculum: Curriculum;
    classLevel: string;
  }) => Promise<ChildProfile>;
  updateChild: (childId: string, patch: Partial<ChildProfile>) => Promise<void>;
  deleteChild: (childId: string) => Promise<void>;
  // Auth
  signInParent: (email: string, password: string, displayName?: string) => Promise<{ error?: string }>;
  registerParent: (email: string, password: string, displayName: string) => Promise<{ error?: string }>;
  signInOwnerDemo: () => void;
  signOut: () => Promise<void>;
  activateDemoSubscription: () => void;
  // Content (managed live via Teacher Studio)
  learningItems: LearningItem[];
  publishedItems: LearningItem[];
  upsertLearningItem: (item: LearningItem) => Promise<void>;
  deleteLearningItem: (id: string) => Promise<void>;
  duplicateLearningItem: (id: string) => Promise<void>;
  bulkImportItems: (items: LearningItem[]) => Promise<void>;
  resetDemoContent: () => void;
  auditLogs: AuditLogEntry[];
  // Progress & Rewards
  records: ActivityRecord[];
  recordActivityCompletion: (input: {
    contentId: string;
    contentTitle: string;
    contentType: LearningItem['type'];
    subject: string;
    topic: string;
    score: number;
    maxScore: number;
    starsEarned: number;
  }) => void;
  // Accessibility & Read-Aloud
  prefs: AccessibilityPrefs;
  updatePrefs: (patch: Partial<AccessibilityPrefs>) => void;
  speakText: (text: string) => void;
  stopSpeech: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const backendMode: 'supabase' | 'demo' = isSupabaseConfigured ? 'supabase' : 'demo';

  const [view, setView] = useState<AppView>('welcome');

  const [parent, setParent] = useState<ParentAccount | null>(() =>
    safeReadStorage<ParentAccount | null>(STORAGE_KEYS.PARENT, null)
  );

  const [childrenList, setChildrenList] = useState<ChildProfile[]>(() =>
    safeReadStorage<ChildProfile[]>(STORAGE_KEYS.CHILDREN, DEFAULT_DEMO_CHILDREN)
  );

  const [activeChildId, setActiveChildId] = useState<string>(() => {
    const stored = safeReadStorage<ChildProfile[]>(STORAGE_KEYS.CHILDREN, DEFAULT_DEMO_CHILDREN);
    return stored[0]?.id ?? DEFAULT_DEMO_CHILDREN[0].id;
  });

  const [learningItems, setLearningItems] = useState<LearningItem[]>(() => {
    const stored = safeReadStorage<LearningItem[] | null>(STORAGE_KEYS.CONTENT, null);
    if (!stored || stored.length === 0) return ALL_SEED_CONTENT;
    // Merge any new seed items that didn't exist yet while preserving teacher edits
    const storedMap = new Map(stored.map((item) => [item.id, item]));
    ALL_SEED_CONTENT.forEach((seed) => {
      if (!storedMap.has(seed.id)) {
        storedMap.set(seed.id, seed);
      }
    });
    return Array.from(storedMap.values());
  });

  const [records, setRecords] = useState<ActivityRecord[]>(() =>
    safeReadStorage<ActivityRecord[]>(STORAGE_KEYS.RECORDS, [
      {
        id: 'rec-seed-1',
        childId: 'demo-child-2',
        contentId: 'lesson-bs-grammar-writing',
        contentTitle: 'Grammar Power: Nouns, Verbs & Adjectives',
        contentType: 'lesson',
        subject: 'English Language',
        topic: 'Parts of Speech & Creative Writing',
        score: 3,
        maxScore: 3,
        starsEarned: 3,
        completedAt: '2026-01-20T15:30:00Z',
      },
      {
        id: 'rec-seed-2',
        childId: 'demo-child-3',
        contentId: 'lesson-ya-fractions-decimals-pct',
        contentTitle: 'Fractions, Decimals & Percentages Mastery',
        contentType: 'lesson',
        subject: 'Mathematics',
        topic: 'Fractions, Decimals & Percentages',
        score: 3,
        maxScore: 3,
        starsEarned: 4,
        completedAt: '2026-01-21T16:00:00Z',
      },
    ])
  );

  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() =>
    safeReadStorage<AuditLogEntry[]>(STORAGE_KEYS.AUDIT, [])
  );

  const [prefs, setPrefs] = useState<AccessibilityPrefs>(() => {
    const systemReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    return safeReadStorage<AccessibilityPrefs>(STORAGE_KEYS.PREFS, {
      reducedMotion: Boolean(systemReduced),
      readAloudEnabled: true,
      speechRate: 0.94,
      voiceURI: '',
    });
  });

  // Sync reduced-motion class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('reduced-motion', prefs.reducedMotion);
    try {
      localStorage.setItem(STORAGE_KEYS.PREFS, JSON.stringify(prefs));
    } catch {
      // ignore quota errors
    }
  }, [prefs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CONTENT, JSON.stringify(learningItems));
    } catch {
      // ignore
    }
  }, [learningItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CHILDREN, JSON.stringify(childrenList));
    } catch {
      // ignore
    }
  }, [childrenList]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(records));
    } catch {
      // ignore
    }
  }, [records]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PARENT, JSON.stringify(parent));
    } catch {
      // ignore
    }
  }, [parent]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.AUDIT, JSON.stringify(auditLogs));
    } catch {
      // ignore
    }
  }, [auditLogs]);

  // If Supabase is configured, hydrate session & published content on mount
  useEffect(() => {
    if (!supabase) return;
    let mounted = true;
    (async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData.session?.user;
      if (user && mounted) {
        const { data: adminRow } = await supabase
          .from('admin_users')
          .select('role')
          .eq('user_id', user.id)
          .maybeSingle();

        const { data: profileRow } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();

        setParent({
          id: user.id,
          email: user.email || '',
          displayName: profileRow?.display_name || user.email?.split('@')[0] || 'Parent',
          role: adminRow?.role === 'owner' ? 'owner' : 'parent',
          subscriptionStatus: profileRow?.subscription_status || 'trial',
          planCurrency: profileRow?.plan_currency || 'NGN',
          createdAt: user.created_at,
        });

        const { data: childRows } = await supabase
          .from('child_profiles')
          .select('*')
          .eq('parent_id', user.id);

        if (childRows && childRows.length > 0 && mounted) {
          const mapped: ChildProfile[] = childRows.map((row) => ({
            id: row.id,
            parentId: row.parent_id,
            nickname: row.nickname,
            avatarEmoji: row.avatar_emoji,
            ageBand: row.age_band,
            curriculum: row.curriculum,
            classLevel: row.class_level,
            stars: row.stars,
            unlockedBadgeIds: row.unlocked_badge_ids || [],
            createdAt: row.created_at,
          }));
          setChildrenList(mapped);
          setActiveChildId(mapped[0].id);
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const navigate = useCallback((next: AppView) => {
    // Prevent overlapping speech when child moves between screens
    speechService.stop();
    setView(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const activeChild = useMemo(
    () => childrenList.find((c) => c.id === activeChildId) ?? childrenList[0] ?? null,
    [childrenList, activeChildId]
  );

  const selectChild = useCallback((childId: string) => {
    speechService.stop();
    setActiveChildId(childId);
  }, []);

  const addChild = useCallback(
    async (input: {
      nickname: string;
      avatarEmoji: string;
      ageBand: AgeBand;
      curriculum: Curriculum;
      classLevel: string;
    }): Promise<ChildProfile> => {
      const parentId = parent?.id || 'demo-parent';
      const newChild: ChildProfile = {
        id: `child-${Date.now()}`,
        parentId,
        nickname: input.nickname.trim(),
        avatarEmoji: input.avatarEmoji,
        ageBand: input.ageBand,
        curriculum: input.curriculum,
        classLevel: input.classLevel,
        stars: 0,
        unlockedBadgeIds: [],
        createdAt: new Date().toISOString(),
      };

      if (supabase && parent) {
        const { data, error } = await supabase
          .from('child_profiles')
          .insert({
            parent_id: parent.id,
            nickname: newChild.nickname,
            avatar_emoji: newChild.avatarEmoji,
            age_band: newChild.ageBand,
            curriculum: newChild.curriculum,
            class_level: newChild.classLevel,
          })
          .select()
          .single();
        if (!error && data) {
          newChild.id = data.id;
        }
      }

      setChildrenList((prev) => [...prev, newChild]);
      setActiveChildId(newChild.id);
      return newChild;
    },
    [parent]
  );

  const updateChild = useCallback(async (childId: string, patch: Partial<ChildProfile>) => {
    setChildrenList((prev) => prev.map((c) => (c.id === childId ? { ...c, ...patch } : c)));
    if (supabase) {
      await supabase
        .from('child_profiles')
        .update({
          ...(patch.nickname ? { nickname: patch.nickname } : {}),
          ...(patch.avatarEmoji ? { avatar_emoji: patch.avatarEmoji } : {}),
          ...(patch.ageBand ? { age_band: patch.ageBand } : {}),
          ...(patch.curriculum ? { curriculum: patch.curriculum } : {}),
          ...(patch.classLevel ? { class_level: patch.classLevel } : {}),
          ...(typeof patch.stars === 'number' ? { stars: patch.stars } : {}),
          ...(patch.unlockedBadgeIds ? { unlocked_badge_ids: patch.unlockedBadgeIds } : {}),
        })
        .eq('id', childId);
    }
  }, []);

  const deleteChild = useCallback(
    async (childId: string) => {
      setChildrenList((prev) => {
        const next = prev.filter((c) => c.id !== childId);
        if (activeChildId === childId && next[0]) {
          setActiveChildId(next[0].id);
        }
        return next;
      });
      if (supabase) {
        await supabase.from('child_profiles').delete().eq('id', childId);
      }
    },
    [activeChildId]
  );

  const signInParent = useCallback(
    async (email: string, password: string, displayName?: string): Promise<{ error?: string }> => {
      if (!email.includes('@')) return { error: 'Please enter a valid email address.' };
      if (password.length < 6) return { error: 'Password must be at least 6 characters.' };

      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return { error: error.message };
        const user = data.user;
        const { data: adminRow } = await supabase
          .from('admin_users')
          .select('role')
          .eq('user_id', user.id)
          .maybeSingle();

        setParent({
          id: user.id,
          email: user.email || email,
          displayName: displayName || user.email?.split('@')[0] || 'Parent',
          role: adminRow?.role === 'owner' ? 'owner' : 'parent',
          subscriptionStatus: 'active',
          planCurrency: 'NGN',
          createdAt: user.created_at,
        });
        return {};
      }

      // Demo mode (explicitly disclosed in UI as local demo)
      setParent({
        id: 'demo-parent',
        email,
        displayName: displayName || email.split('@')[0] || 'Parent',
        role: 'parent',
        subscriptionStatus: 'trial',
        planCurrency: 'NGN',
        createdAt: new Date().toISOString(),
      });
      return {};
    },
    []
  );

  const registerParent = useCallback(
    async (email: string, password: string, displayName: string): Promise<{ error?: string }> => {
      if (!displayName.trim()) return { error: 'Please enter your name.' };
      if (!email.includes('@')) return { error: 'Please enter a valid email address.' };
      if (password.length < 6) return { error: 'Password must be at least 6 characters.' };

      if (supabase) {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) return { error: error.message };
        if (data.user) {
          await supabase.from('profiles').upsert({
            id: data.user.id,
            email,
            display_name: displayName.trim(),
          });
          setParent({
            id: data.user.id,
            email,
            displayName: displayName.trim(),
            role: 'parent', // Owner role is NEVER assigned via public signup
            subscriptionStatus: 'trial',
            planCurrency: 'NGN',
            createdAt: new Date().toISOString(),
          });
        }
        return {};
      }

      setParent({
        id: 'demo-parent',
        email,
        displayName: displayName.trim(),
        role: 'parent',
        subscriptionStatus: 'trial',
        planCurrency: 'NGN',
        createdAt: new Date().toISOString(),
      });
      return {};
    },
    []
  );

  const signInOwnerDemo = useCallback(() => {
    if (backendMode === 'supabase') return; // Never bypass real Supabase owner check
    setParent({
      id: 'demo-owner',
      email: 'owner@tehilahedufun.demo',
      displayName: 'Tehilah Founder (Demo Owner)',
      role: 'owner',
      subscriptionStatus: 'active',
      planCurrency: 'NGN',
      createdAt: new Date().toISOString(),
    });
    navigate('teacher_studio');
  }, [backendMode, navigate]);

  const signOut = useCallback(async () => {
    speechService.stop();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setParent(null);
    setView('welcome');
  }, []);

  const activateDemoSubscription = useCallback(() => {
    setParent((prev) =>
      prev
        ? { ...prev, subscriptionStatus: 'active' }
        : {
            id: 'demo-parent',
            email: 'family@tehilahedufun.demo',
            displayName: 'Tehilah Family',
            role: 'parent',
            subscriptionStatus: 'active',
            planCurrency: 'NGN',
            createdAt: new Date().toISOString(),
          }
    );
  }, []);

  const logAudit = useCallback(
    (action: AuditLogEntry['action'], itemTitle: string) => {
      setAuditLogs((prev) => [
        {
          id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          action,
          itemTitle,
          timestamp: new Date().toISOString(),
          actor: parent?.displayName || 'Teacher Studio Owner',
        },
        ...prev.slice(0, 49),
      ]);
    },
    [parent]
  );

  const upsertLearningItem = useCallback(
    async (item: LearningItem) => {
      const updated = { ...item, updatedAt: new Date().toISOString() };
      setLearningItems((prev) => {
        const exists = prev.some((x) => x.id === updated.id);
        logAudit(exists ? 'update' : 'create', updated.title);
        return exists ? prev.map((x) => (x.id === updated.id ? updated : x)) : [updated, ...prev];
      });

      if (supabase && parent?.role === 'owner') {
        await supabase.from('learning_content').upsert({
          id: updated.id,
          title: updated.title,
          subtitle: updated.subtitle,
          emoji: updated.emoji,
          content_type: updated.type,
          curriculum: updated.curriculum,
          age_bands: updated.ageBands,
          class_levels: updated.classLevels,
          term: updated.term,
          subject: updated.subject,
          topic: updated.topic,
          subtopic: updated.subtopic,
          difficulty: updated.difficulty,
          learning_objective: updated.learningObjective,
          instructions: updated.instructions,
          tags: updated.tags,
          status: updated.status,
          image_url: updated.imageUrl,
          alt_text: updated.altText,
          audio_url: updated.audioUrl,
          video_url: updated.videoUrl,
          transcript: updated.transcript,
          rights_note: updated.rightsNote,
          payload: updated,
          updated_at: updated.updatedAt,
        });
      }
    },
    [logAudit, parent]
  );

  const deleteLearningItem = useCallback(
    async (id: string) => {
      setLearningItems((prev) => {
        const target = prev.find((x) => x.id === id);
        if (target) logAudit('delete', target.title);
        return prev.filter((x) => x.id !== id);
      });
      if (supabase && parent?.role === 'owner') {
        await supabase.from('learning_content').delete().eq('id', id);
      }
    },
    [logAudit, parent]
  );

  const duplicateLearningItem = useCallback(
    async (id: string) => {
      const source = learningItems.find((x) => x.id === id);
      if (!source) return;
      const copy: LearningItem = {
        ...source,
        id: `${source.type}-${Date.now()}`,
        title: `${source.title} (Copy)`,
        status: 'draft',
        updatedAt: new Date().toISOString(),
      };
      await upsertLearningItem(copy);
    },
    [learningItems, upsertLearningItem]
  );

  const bulkImportItems = useCallback(
    async (items: LearningItem[]) => {
      setLearningItems((prev) => {
        const byId = new Map(prev.map((x) => [x.id, x]));
        items.forEach((item) => byId.set(item.id, item));
        return Array.from(byId.values());
      });
      logAudit('import', `${items.length} learning item(s)`);
    },
    [logAudit]
  );

  const resetDemoContent = useCallback(() => {
    setLearningItems(ALL_SEED_CONTENT);
  }, []);

  const recordActivityCompletion = useCallback(
    (input: {
      contentId: string;
      contentTitle: string;
      contentType: LearningItem['type'];
      subject: string;
      topic: string;
      score: number;
      maxScore: number;
      starsEarned: number;
    }) => {
      if (!activeChild) return;

      const record: ActivityRecord = {
        id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        childId: activeChild.id,
        ...input,
        completedAt: new Date().toISOString(),
      };

      setRecords((prev) => {
        const nextRecords = [record, ...prev];
        const childRecords = nextRecords.filter((r) => r.childId === activeChild.id);
        const newStars = activeChild.stars + Math.max(0, input.starsEarned);
        const unlocked = BADGE_DEFINITIONS.filter((b) => b.check(newStars, childRecords)).map(
          (b) => b.id
        );
        const mergedBadges = Array.from(new Set([...activeChild.unlockedBadgeIds, ...unlocked]));

        setChildrenList((childrenPrev) =>
          childrenPrev.map((c) =>
            c.id === activeChild.id
              ? { ...c, stars: newStars, unlockedBadgeIds: mergedBadges }
              : c
          )
        );
        return nextRecords;
      });

      if (supabase) {
        void supabase.from('activity_progress').insert({
          child_id: activeChild.id,
          content_id: input.contentId,
          content_title: input.contentTitle,
          content_type: input.contentType,
          subject: input.subject,
          topic: input.topic,
          score: input.score,
          max_score: input.maxScore,
          stars_earned: input.starsEarned,
        });
      }
    },
    [activeChild]
  );

  const updatePrefs = useCallback((patch: Partial<AccessibilityPrefs>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const speakText = useCallback(
    (text: string) => {
      if (!prefs.readAloudEnabled) return;
      speechService.speak(text, {
        rate: prefs.speechRate,
        voiceURI: prefs.voiceURI || undefined,
      });
    },
    [prefs.readAloudEnabled, prefs.speechRate, prefs.voiceURI]
  );

  const stopSpeech = useCallback(() => {
    speechService.stop();
  }, []);

  const publishedItems = useMemo(
    () => learningItems.filter((item) => item.status === 'published'),
    [learningItems]
  );

  const value: AppContextValue = {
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
    signInOwnerDemo,
    signOut,
    activateDemoSubscription,
    learningItems,
    publishedItems,
    upsertLearningItem,
    deleteLearningItem,
    duplicateLearningItem,
    bulkImportItems,
    resetDemoContent,
    auditLogs,
    records,
    recordActivityCompletion,
    prefs,
    updatePrefs,
    speakText,
    stopSpeech,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
