import DOMPurify from 'dompurify';
import { marked } from 'marked';

export interface KatexLike {
  renderToString(tex: string, options?: Record<string, unknown>): string;
}

let linkHookInstalled = false;
function installHook(): void {
  if (linkHookInstalled) return;
  linkHookInstalled = true;
  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.tagName === 'A') {
      node.setAttribute('target', '_blank');
      node.setAttribute('rel', 'noopener noreferrer');
    }
  });
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface MathSegment {
  start: number;
  end: number;
  tex: string;
  display: boolean;
}

const MATH_PATTERN = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$([^$\n]+?)\$/g;

export function findMathSegments(text: string): MathSegment[] {
  const segments: MathSegment[] = [];
  MATH_PATTERN.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = MATH_PATTERN.exec(text)) !== null) {
    const display = match[1] !== undefined || match[2] !== undefined;
    const raw = match[1] ?? match2(match) ?? '';
    const tex = raw.trim();
    if (!tex) continue;
    segments.push({ start: match.index, end: match.index + match[0].length, tex, display });
  }
  return segments;
}

function match2(match: RegExpExecArray): string | undefined {
  return match[2] ?? match[3] ?? match[4];
}

export function renderRichText(text: string, katex?: KatexLike | null): string {
  installHook();
  const segments = findMathSegments(text);
  let protectedText = '';
  let cursor = 0;
  const math: { token: string; tex: string; display: boolean; raw: string }[] = [];

  segments.forEach((segment, index) => {
    protectedText += text.slice(cursor, segment.start);
    const token = `P4RLEYM4TH${index}X`;
    protectedText += token;
    math.push({ token, tex: segment.tex, display: segment.display, raw: text.slice(segment.start, segment.end) });
    cursor = segment.end;
  });
  protectedText += text.slice(cursor);

  let html: string;
  try {
    const rendered = marked.parse(protectedText, { async: false, gfm: true, breaks: true });
    html = typeof rendered === 'string' ? rendered : escapeHtml(protectedText);
  } catch {
    html = `<p>${escapeHtml(protectedText)}</p>`;
  }

  let clean = DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['style', 'iframe', 'form', 'input', 'button', 'object', 'embed', 'svg', 'math', 'script'],
    FORBID_ATTR: ['style', 'onerror', 'onclick'],
  });

  for (const item of math) {
    let replacement: string;
    if (katex) {
      try {
        replacement = katex.renderToString(item.tex, {
          throwOnError: false,
          strict: 'ignore',
          displayMode: item.display,
          trust: false,
        });
      } catch {
        replacement = `<code>${escapeHtml(item.raw)}</code>`;
      }
    } else {
      replacement = `<span class="math-fallback">${escapeHtml(item.raw)}</span>`;
    }
    const wrapped = item.display ? `<span class="math-block">${replacement}</span>` : replacement;
    clean = clean.split(item.token).join(wrapped);
  }
  return clean;
}
