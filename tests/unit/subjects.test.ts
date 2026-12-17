import { describe, expect, it } from 'vitest';
import {
  SUBJECTS,
  SUBJECTS_BY_CATEGORY,
  SUBJECT_CATEGORIES,
  SUBJECT_COUNT,
  SUBJECT_LEVELS,
  filterSubjects,
  getSubjectByName,
  getSubjectBySlug,
  recommendedSubjectForGrade,
} from '../../src/data/subjects';

describe('subject catalogue', () => {
  it('lists 177 unique subjects and slugs', () => {
    expect(SUBJECT_COUNT).toBe(177);
    expect(SUBJECTS).toHaveLength(177);
    expect(new Set(SUBJECTS.map((subject) => subject.name)).size).toBe(177);
    expect(new Set(SUBJECTS.map((subject) => subject.slug)).size).toBe(177);
  });

  it('gives every subject a real category, level, and focus', () => {
    for (const subject of SUBJECTS) {
      expect(SUBJECT_CATEGORIES, subject.name).toContain(subject.category);
      expect(SUBJECT_LEVELS, subject.name).toContain(subject.level);
      expect(subject.focus.length, subject.name).toBeGreaterThan(10);
      expect(subject.slug, subject.name).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
  });

  it('groups every subject into exactly one category bucket', () => {
    const grouped = SUBJECT_CATEGORIES.flatMap((category) => SUBJECTS_BY_CATEGORY[category]);
    expect(grouped).toHaveLength(177);
    expect(new Set(grouped.map((subject) => subject.slug)).size).toBe(177);
    for (const category of SUBJECT_CATEGORIES) {
      expect(SUBJECTS_BY_CATEGORY[category].length, category).toBeGreaterThan(0);
    }
  });
});

describe('subject lookup and filtering', () => {
  it('finds subjects by name and slug', () => {
    const geometry = getSubjectByName('Geometry');
    expect(geometry?.category).toBe('Math');
    expect(geometry?.focus).toContain('Proofs, triangles');
    expect(getSubjectBySlug(geometry?.slug ?? '')).toEqual(geometry);
    expect(getSubjectByName('Underwater Basket Weaving')).toBeUndefined();
  });

  it('filters by search text across name, focus, and category', () => {
    expect(filterSubjects({ query: 'triangles' }).map((subject) => subject.name)).toContain('Geometry');
    expect(filterSubjects({ query: 'calculus' }).length).toBeGreaterThanOrEqual(2);
    expect(filterSubjects({ query: 'zzzz-no-match' })).toEqual([]);
  });

  it('filters by category and level together', () => {
    const math = filterSubjects({ category: 'Math' });
    expect(math.length).toBeGreaterThan(10);
    expect(math.every((subject) => subject.category === 'Math')).toBe(true);

    const ap = filterSubjects({ query: 'calculus', level: 'AP' });
    expect(ap.length).toBeGreaterThan(0);
    expect(ap.every((subject) => subject.level === 'AP')).toBe(true);
  });

  it('recommends a starting subject that exists for each grade', () => {
    const expected: Record<string, string> = {
      'Grade 6': 'Pre-Algebra',
      'Grade 7': 'Pre-Algebra',
      'Grade 8': 'Algebra 1',
      'Grade 9': 'Geometry',
      'Grade 10': 'Algebra 2',
      'Grade 11': 'Precalculus',
      'Grade 12': 'Calculus',
    };
    for (const [grade, subject] of Object.entries(expected)) {
      expect(recommendedSubjectForGrade(grade), grade).toBe(subject);
      expect(getSubjectByName(subject), subject).toBeDefined();
    }
    expect(recommendedSubjectForGrade('Other')).toBe('Algebra 1');
  });
});
