import type { AgeBand, ContentType, Curriculum, Difficulty, LearningItem, PublicationStatus } from '../types/models';

export interface ContentFilterCriteria {
  ageBand?: AgeBand | 'all';
  curriculum?: Curriculum | 'all';
  subject?: string | 'all';
  classLevel?: string | 'all';
  type?: ContentType | 'all';
  difficulty?: Difficulty | 'all';
  status?: PublicationStatus | 'all';
  search?: string;
  publishedOnly?: boolean;
}

export function filterLearningContent(
  items: LearningItem[],
  criteria: ContentFilterCriteria
): LearningItem[] {
  const query = (criteria.search ?? '').trim().toLowerCase();

  return items.filter((item) => {
    if (criteria.publishedOnly && item.status !== 'published') return false;
    if (criteria.status && criteria.status !== 'all' && item.status !== criteria.status) return false;

    if (criteria.ageBand && criteria.ageBand !== 'all') {
      if (!item.ageBands.includes(criteria.ageBand)) return false;
    }

    if (criteria.curriculum && criteria.curriculum !== 'all' && criteria.curriculum !== 'both') {
      if (item.curriculum !== 'both' && item.curriculum !== criteria.curriculum) return false;
    }

    if (criteria.subject && criteria.subject !== 'all') {
      if (item.subject.toLowerCase() !== criteria.subject.toLowerCase()) return false;
    }

    if (criteria.classLevel && criteria.classLevel !== 'all') {
      if (
        item.classLevels.length > 0 &&
        !item.classLevels.some((c) => c.toLowerCase() === criteria.classLevel!.toLowerCase())
      ) {
        return false;
      }
    }

    if (criteria.type && criteria.type !== 'all' && item.type !== criteria.type) {
      return false;
    }

    if (criteria.difficulty && criteria.difficulty !== 'all' && item.difficulty !== criteria.difficulty) {
      return false;
    }

    if (query) {
      const haystack = [
        item.title,
        item.subtitle ?? '',
        item.subject,
        item.topic,
        item.subtopic ?? '',
        item.learningObjective,
        ...item.tags,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateLearningItem(item: Partial<LearningItem>): ValidationResult {
  const errors: string[] = [];
  if (!item.title || item.title.trim().length < 2) {
    errors.push('Title must be at least 2 characters.');
  }
  if (!item.ageBands || item.ageBands.length === 0) {
    errors.push('Select at least one target age band.');
  }
  if (!item.curriculum) {
    errors.push('Select a curriculum (Nigerian, British, or Both).');
  }
  if (!item.subject || !item.subject.trim()) {
    errors.push('Subject is required.');
  }
  if (!item.topic || !item.topic.trim()) {
    errors.push('Topic is required.');
  }
  if (item.imageUrl && (!item.altText || !item.altText.trim())) {
    errors.push('Add alt text describing the image for accessibility.');
  }
  if (item.questions && item.questions.length > 0) {
    item.questions.forEach((q, idx) => {
      if (!q.prompt.trim()) errors.push(`Question ${idx + 1} needs prompt text.`);
      if (q.options.filter((o) => o.trim()).length < 2) {
        errors.push(`Question ${idx + 1} needs at least 2 answer choices.`);
      }
      if (q.correctIndex < 0 || q.correctIndex >= q.options.length) {
        errors.push(`Question ${idx + 1} has an invalid correct answer index.`);
      }
    });
  }
  return { valid: errors.length === 0, errors };
}

export function exportContentToCSV(items: LearningItem[]): string {
  const headers = [
    'id',
    'title',
    'type',
    'curriculum',
    'ageBands',
    'classLevels',
    'subject',
    'topic',
    'difficulty',
    'status',
    'learningObjective',
    'instructions',
    'tags',
  ];

  const escapeCsv = (val: string) => {
    const clean = String(val ?? '').replace(/"/g, '""');
    return `"${clean}"`;
  };

  const rows = items.map((item) =>
    [
      item.id,
      item.title,
      item.type,
      item.curriculum,
      item.ageBands.join('|'),
      item.classLevels.join('|'),
      item.subject,
      item.topic,
      item.difficulty,
      item.status,
      item.learningObjective,
      item.instructions,
      item.tags.join('|'),
    ]
      .map(escapeCsv)
      .join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}

export function parseContentJSONImport(rawJson: string): {
  items: LearningItem[];
  errors: string[];
} {
  const errors: string[] = [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { items: [], errors: ['Invalid JSON syntax. Please check your file formatting.'] };
  }

  const list = Array.isArray(parsed) ? parsed : [parsed];
  const validItems: LearningItem[] = [];

  list.forEach((entry, index) => {
    if (!entry || typeof entry !== 'object') {
      errors.push(`Row ${index + 1}: Not a valid object.`);
      return;
    }
    const candidate = entry as Partial<LearningItem>;
    const validation = validateLearningItem(candidate);
    if (!validation.valid) {
      errors.push(`Row ${index + 1} (${candidate.title || 'Untitled'}): ${validation.errors.join(' ')}`);
      return;
    }
    validItems.push({
      id: candidate.id || `import-${Date.now()}-${index}`,
      title: candidate.title!.trim(),
      subtitle: candidate.subtitle,
      emoji: candidate.emoji || '⭐',
      type: candidate.type || 'quiz',
      curriculum: candidate.curriculum || 'both',
      ageBands: candidate.ageBands!,
      classLevels: candidate.classLevels || [],
      term: candidate.term || 'All Terms',
      subject: candidate.subject!.trim(),
      topic: candidate.topic!.trim(),
      subtopic: candidate.subtopic,
      difficulty: candidate.difficulty || 'beginner',
      learningObjective: candidate.learningObjective || '',
      instructions: candidate.instructions || 'Read carefully and choose the best answer.',
      tags: candidate.tags || [],
      status: candidate.status || 'draft',
      imageUrl: candidate.imageUrl,
      altText: candidate.altText,
      audioUrl: candidate.audioUrl,
      videoUrl: candidate.videoUrl,
      transcript: candidate.transcript,
      rightsNote: candidate.rightsNote || 'Original Tehilah EduFun content',
      updatedAt: new Date().toISOString(),
      lessonSlides: candidate.lessonSlides,
      questions: candidate.questions,
      unscrambleItems: candidate.unscrambleItems,
      matchingPairs: candidate.matchingPairs,
      fillGapItems: candidate.fillGapItems,
      oddOneOutItems: candidate.oddOneOutItems,
      patternItems: candidate.patternItems,
      sortingBuckets: candidate.sortingBuckets,
      sortingItems: candidate.sortingItems,
      riddles: candidate.riddles,
      jokes: candidate.jokes,
      story: candidate.story,
      audioTrack: candidate.audioTrack,
      tracingSpec: candidate.tracingSpec,
      spellingWords: candidate.spellingWords,
    });
  });

  return { items: validItems, errors };
}

export function sanitizePlainText(input: string): string {
  return input.replace(/[<>]/g, '').trim();
}
