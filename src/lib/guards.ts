const CRISIS_PATTERNS: RegExp[] = [
  /\bkill(?:ing)?\s+myself\b/i,
  /\bend\s+(?:my\s+life|it\s+all)\b/i,
  /\bwant(?:s|ed)?\s+to\s+die\b/i,
  /\b(?:wish|wishing)\s+(?:i\s+was|i\s+were|to\s+be)\s+dead\b/i,
  /\bbetter\s+off\s+dead\b/i,
  /\bself[-\s]?harm(?:ing)?\b/i,
  /\bhurt(?:ing)?\s+myself\b/i,
  /\bcut(?:ting)?\s+myself\b/i,
  /\b(?:don'?t|do\s+not|doesn'?t)\s+want\s+to\s+(?:live|be\s+alive|wake\s+up)\b/i,
  /\bsuicidal\b/i,
  /\b(?:want|wants|wanting|thinking\s+about|thought\s+about|plan(?:ning)?\s+to|going\s+to|tried\s+to|try\s+to)\s+(?:commit\s+)?suicide\b/i,
  /\b(?:take|taking|took)\s+(?:all\s+)?(?:the\s+)?pills\b/i,
  /\boverdose\b/i,
];

export function detectCrisis(text: string): boolean {
  return CRISIS_PATTERNS.some((pattern) => pattern.test(text));
}

export const CRISIS_RESPONSE = [
  "I'm really glad you told me, and I'm taking it seriously. I'm only a study tool, so I can't help with this — but you deserve support from a real person right now.",
  'Please tell a trusted adult today: a parent, guardian, school counselor, or teacher. If you might act on these thoughts or you are in immediate danger, call or text 988 (Suicide & Crisis Lifeline, US) or call 911. Outside the US, contact your local emergency number.',
  "We can pause the lesson. You don't have to handle this alone.",
].join('\n\n');

export const SAFETY_CHECKIN_NOTE =
  'Parley paused a lesson for a safety check-in. Please talk with your student today.';

function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
}

/**
 * Browser speech recognition can hear the tutor's own text-to-speech through
 * speakers. This lightweight check ignores transcripts that closely match what
 * the tutor is currently saying, so hands-free mode does not interrupt itself.
 */
export function looksLikeEcho(heard: string, spoken: string): boolean {
  const heardWords = words(heard);
  const spokenWords = words(spoken);
  if (heardWords.length === 0 || spokenWords.length === 0) return false;

  if (heardWords.length === 1) {
    const word = heardWords[0];
    return word.length >= 3 && spokenWords.includes(word);
  }

  const heardPhrase = heardWords.join(' ');
  const spokenPhrase = spokenWords.join(' ');
  if (heardWords.length >= 2 && spokenPhrase.includes(heardPhrase)) return true;

  const spokenSet = new Set(spokenWords);
  const overlap = heardWords.filter((word) => spokenSet.has(word)).length;
  return overlap / heardWords.length >= 0.6;
}
