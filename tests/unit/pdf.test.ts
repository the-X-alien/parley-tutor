import { describe, expect, it } from 'vitest';
import {
  formatRetrievedContext,
  pageTextToChunks,
  retrieveRelevantChunks,
  tokenizeForSearch,
} from '../../src/lib/pdf';
import type { StudyDoc } from '../../src/lib/types';

describe('PDF search tokenizer', () => {
  it('lowercases, drops stopwords and single letters, and folds plurals and -ing', () => {
    expect(tokenizeForSearch('What are the Pythagorean theorems?')).toEqual(['pythagorean', 'theorem']);
    expect(tokenizeForSearch('studies solving triangles x + y = 12')).toEqual(['study', 'solv', 'triangl', '12']);
    expect(tokenizeForSearch('   ')).toEqual([]);
  });
});

describe('page chunking', () => {
  it('keeps a short page as one passage with a stable id', () => {
    const chunks = pageTextToChunks('doc-1', 2, '  The Pythagorean theorem relates the legs and the hypotenuse.  ');
    expect(chunks).toHaveLength(1);
    expect(chunks[0]).toEqual({
      id: 'doc-1:2:0',
      page: 2,
      text: 'The Pythagorean theorem relates the legs and the hypotenuse.',
    });
  });

  it('splits long pages into bounded, overlapping passages', () => {
    const sentence = 'A right triangle has one angle that measures exactly ninety degrees. ';
    const longText = sentence.repeat(60);
    const chunks = pageTextToChunks('doc-2', 5, longText);
    expect(chunks.length).toBeGreaterThan(2);
    for (const [index, chunk] of chunks.entries()) {
      expect(chunk.id).toBe(`doc-2:5:${index}`);
      expect(chunk.page).toBe(5);
      expect(chunk.text.length).toBeLessThanOrEqual(1100);
      expect(chunk.text.length).toBeGreaterThan(0);
    }
    // Consecutive passages overlap, so nothing at a split point is lost to keyword search.
    const firstEnd = chunks[0].text.slice(-40);
    expect(chunks[1].text).toContain(firstEnd.trim().slice(0, 25));
    expect(chunks[chunks.length - 1].text).toContain('ninety degrees.');
  });
});

describe('passage retrieval', () => {
  const doc = {
    id: 'doc-1',
    profileId: 'profile-1',
    name: 'algebra-textbook.pdf',
    kind: 'pdf',
    mime: 'application/pdf',
    size: 1200,
    createdAt: 1,
    chunks: [
      {
        id: 'doc-1:1:0',
        page: 1,
        text: 'Photosynthesis converts light energy into chemical energy inside chloroplasts.',
      },
      {
        id: 'doc-1:2:0',
        page: 2,
        text: 'The Pythagorean theorem relates the legs and hypotenuse of a right triangle: a squared plus b squared equals c squared.',
      },
      {
        id: 'doc-1:2:1',
        page: 2,
        text: 'To find a missing hypotenuse, square the legs, add them, and take the square root of the sum.',
      },
    ],
  } as StudyDoc;

  const imageDoc = {
    id: 'img-1',
    profileId: 'profile-1',
    name: 'homework.png',
    kind: 'image',
    mime: 'image/png',
    size: 100,
    createdAt: 2,
  } as StudyDoc;

  it('ranks the page that answers the question first and ignores image docs', () => {
    const hits = retrieveRelevantChunks([doc, imageDoc], 'How do I find the hypotenuse with the Pythagorean theorem?');
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.length).toBeLessThanOrEqual(5);
    expect(hits[0].page).toBe(2);
    expect(hits[0].docName).toBe('algebra-textbook.pdf');
    expect(hits[0].text).toContain('hypotenuse');
    expect(hits.every((hit) => hit.docId === 'doc-1')).toBe(true);
  });

  it('returns nothing for an empty query or a query with only stopwords', () => {
    expect(retrieveRelevantChunks([doc], '')).toEqual([]);
    expect(retrieveRelevantChunks([doc], 'what is the of and to')).toEqual([]);
    expect(retrieveRelevantChunks([], 'pythagorean theorem')).toEqual([]);
  });

  it('respects topK and formats sources with page numbers', () => {
    const hits = retrieveRelevantChunks([doc], 'hypotenuse triangle squared', 1);
    expect(hits).toHaveLength(1);
    const context = formatRetrievedContext(hits);
    expect(context).toContain('[Source: algebra-textbook.pdf, page 2]');
    expect(formatRetrievedContext([])).toBe('');
  });
});
