import { describe, expect, it } from 'vitest';
import { CRISIS_RESPONSE, detectCrisis, looksLikeEcho } from '../../src/lib/guards';

describe('detectCrisis', () => {
  it('catches direct self-harm statements', () => {
    const phrases = [
      'I want to kill myself',
      "I've been thinking about suicide",
      'I want to die',
      'I might overdose tonight',
      'I keep hurting myself',
      'Everyone would be better off dead',
    ];
    for (const phrase of phrases) {
      expect(detectCrisis(phrase), phrase).toBe(true);
    }
  });

  it('does not flag ordinary homework frustration', () => {
    const phrases = [
      'I do not understand the Pythagorean theorem.',
      'This problem is really hard and I am frustrated.',
      'My teacher killed the mood with a pop quiz.',
      'Can you help me with quadratic equations?',
    ];
    for (const phrase of phrases) {
      expect(detectCrisis(phrase), phrase).toBe(false);
    }
  });

  it('points to real people and 988 in the fixed response', () => {
    expect(CRISIS_RESPONSE).toContain('988');
    expect(CRISIS_RESPONSE).toContain('trusted adult');
  });
});

describe('looksLikeEcho', () => {
  const spoken = 'Which side is across from the right angle?';

  it('matches transcripts of the tutor voice', () => {
    expect(looksLikeEcho('which side is across from the right angle', spoken)).toBe(true);
    expect(looksLikeEcho('hypotenuse', 'The hypotenuse is across from the right angle.')).toBe(true);
  });

  it('does not match a genuine follow-up', () => {
    expect(looksLikeEcho('what do we do after that', spoken)).toBe(false);
    expect(looksLikeEcho('can you explain the legs', spoken)).toBe(false);
  });

  it('returns false for empty input', () => {
    expect(looksLikeEcho('', spoken)).toBe(false);
    expect(looksLikeEcho('hello', '')).toBe(false);
  });
});
