import { describe, expect, it } from 'vitest';
import { SEED_LESSONS } from '../data/seedLessons';
import { SEED_PLAYZONE } from '../data/seedPlayZone';
import {
  exportContentToCSV,
  filterLearningContent,
  parseContentJSONImport,
  validateLearningItem,
} from '../utils/contentFilter';
import { formatDualPrice, formatNaira, getUsdEquivalent } from '../utils/pricing';

describe('Content Filtering & Curriculum Tagging', () => {
  const allItems = [...SEED_LESSONS, ...SEED_PLAYZONE];

  it('filters strictly by age band', () => {
    const little = filterLearningContent(allItems, { ageBand: '3-5', publishedOnly: true });
    expect(little.length).toBeGreaterThan(0);
    expect(little.every((item) => item.ageBands.includes('3-5'))).toBe(true);
  });

  it('filters by Nigerian curriculum while keeping items tagged Both', () => {
    const ng = filterLearningContent(allItems, { curriculum: 'nigerian', publishedOnly: true });
    expect(ng.length).toBeGreaterThan(0);
    expect(ng.every((item) => item.curriculum === 'nigerian' || item.curriculum === 'both')).toBe(true);
  });

  it('includes Common Entrance mock exams for Young Achievers (9-10)', () => {
    const exams = filterLearningContent(allItems, {
      ageBand: '9-10',
      type: 'common_entrance',
      publishedOnly: true,
    });
    expect(exams.length).toBeGreaterThanOrEqual(2);
    expect(exams[0].questions?.length).toBeGreaterThanOrEqual(6);
  });

  it('hides draft and archived items when publishedOnly is true', () => {
    const withDraft = [
      ...allItems,
      { ...SEED_LESSONS[0], id: 'secret-draft', title: 'Hidden Draft Lesson', status: 'draft' as const },
    ];
    const visible = filterLearningContent(withDraft, { publishedOnly: true });
    expect(visible.some((i) => i.id === 'secret-draft')).toBe(false);
  });
});

describe('Teacher Studio Validation & CSV/JSON Import-Export', () => {
  it('rejects incomplete items and requires alt text when an image is provided', () => {
    const res = validateLearningItem({
      title: 'A',
      ageBands: [],
      imageUrl: 'https://example.com/pic.png',
      altText: '',
    });
    expect(res.valid).toBe(false);
    expect(res.errors.length).toBeGreaterThanOrEqual(3);
  });

  it('exports valid CSV rows and parses JSON import with error reporting', () => {
    const csv = exportContentToCSV(SEED_LESSONS.slice(0, 2));
    expect(csv.split('\n').length).toBe(3);
    expect(csv).toContain('Jolly Phonics');

    const jsonSample = JSON.stringify([
      {
        title: 'Custom Teacher Quiz',
        type: 'quiz',
        curriculum: 'nigerian',
        ageBands: ['6-8'],
        subject: 'Mathematics',
        topic: 'Fractions',
        status: 'published',
      },
      {
        title: 'X',
        ageBands: [],
      },
    ]);

    const parsed = parseContentJSONImport(jsonSample);
    expect(parsed.items.length).toBe(1);
    expect(parsed.items[0].title).toBe('Custom Teacher Quiz');
    expect(parsed.errors.length).toBe(1);
  });
});

describe('Subscription Pricing (₦6,000 + USD Equivalent)', () => {
  it('formats ₦6,000 and computes accurate USD equivalent', () => {
    expect(formatNaira(6000)).toBe('₦6,000');
    expect(getUsdEquivalent(6000, 1500)).toBe(4);
    const dual = formatDualPrice(6000, 1500);
    expect(dual.ngn).toBe('₦6,000');
    expect(dual.usd).toBe('$4.00 USD');
    expect(dual.combined).toContain('₦6,000');
    expect(dual.combined).toContain('$4.00 USD');
  });
});
