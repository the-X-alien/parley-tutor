import { describe, expect, it } from 'vitest';
import {
  clamp,
  firstName,
  formatBytes,
  formatClock,
  formatDuration,
  initials,
  maskKey,
  normalizeWhitespace,
  pluralize,
  safeFilename,
  sha256Hex,
  truncate,
} from '../../src/lib/utils';

describe('formatting helpers', () => {
  it('formats duration in seconds, minutes, and hours', () => {
    expect(formatDuration(0)).toBe('0s');
    expect(formatDuration(59)).toBe('59s');
    expect(formatDuration(60)).toBe('1 min');
    expect(formatDuration(3599)).toBe('59 min');
    expect(formatDuration(3600)).toBe('1h');
    expect(formatDuration(3660)).toBe('1h 1m');
    expect(formatDuration(-5)).toBe('0s');
    expect(formatDuration(Number.NaN)).toBe('0s');
  });

  it('formats a clock that keeps counting past an hour', () => {
    expect(formatClock(0)).toBe('00:00');
    expect(formatClock(65)).toBe('01:05');
    expect(formatClock(3661.9)).toBe('61:01');
  });

  it('formats file sizes', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1536)).toBe('2 KB');
    expect(formatBytes(1024 * 1024)).toBe('1.0 MB');
  });

  it('makes initials, first names, and plurals', () => {
    expect(initials('Dhiaan Dave')).toBe('DD');
    expect(initials('dhiaan')).toBe('DH');
    expect(initials('  ')).toBe('P');
    expect(firstName('  Dhiaan Dave ')).toBe('Dhiaan');
    expect(pluralize(1, 'session')).toBe('1 session');
    expect(pluralize(3, 'session')).toBe('3 sessions');
  });
});

describe('text and key helpers', () => {
  it('truncates on a word boundary with an ellipsis', () => {
    expect(truncate('  hello   world  ', 8)).toBe('hello w…');
    expect(truncate('short', 20)).toBe('short');
    expect(truncate('abcdef', 3)).toBe('ab…');
  });

  it('clamps numbers', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-3, 0, 10)).toBe(0);
    expect(clamp(99, 0, 10)).toBe(10);
  });

  it('masks API keys and never shows more than the last four characters', () => {
    expect(maskKey('AIzaSyTEST-KEY-NOT-REAL-0000')).toBe('••••••••0000');
    expect(maskKey('short')).toBe('••••••••');
    expect(maskKey('  AIzaSyTEST-KEY-9876  ')).toBe('••••••••9876');
  });

  it('builds safe filenames and normalizes whitespace', () => {
    expect(safeFilename('Chapter 7: Pythagorean Theorem!!.pdf')).toBe('chapter-7-pythagorean-theorem-pdf');
    expect(safeFilename('!!!')).toBe('parley');
    expect(normalizeWhitespace('a  \t b\n\n\n\nc')).toBe('a b\n\nc');
  });

  it('hashes text with SHA-256 for local PIN checks', async () => {
    expect(await sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });
});
