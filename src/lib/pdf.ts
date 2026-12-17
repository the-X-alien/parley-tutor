import type { DocChunk, StudyDoc } from './types';

export const PDF_MAX_PAGES = 2000;
export const PDF_MAX_CHUNKS = 4500;
export const IMAGE_MAX_SIDE = 1600;

const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'but', 'by', 'can', 'could', 'did', 'do', 'does',
  'for', 'from', 'had', 'has', 'have', 'help', 'here', 'how', 'i', 'im', 'in', 'into', 'is', 'it',
  'its', 'me', 'my', 'of', 'on', 'or', 'our', 'please', 'she', 'should', 'so', 'that', 'the',
  'their', 'them', 'then', 'there', 'these', 'they', 'this', 'to', 'was', 'we', 'were', 'what',
  'when', 'where', 'which', 'who', 'why', 'will', 'with', 'would', 'you', 'your',
]);

export function tokenizeForSearch(text: string): string[] {
  const raw = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length >= 2 && !STOPWORDS.has(token));
  return raw.map((token) => {
    if (token.length > 5 && token.endsWith('ies')) return `${token.slice(0, -3)}y`;
    if (token.length > 5 && token.endsWith('ing')) return token.slice(0, -3);
    if (token.length > 4 && token.endsWith('es')) return token.slice(0, -2);
    if (token.length > 3 && token.endsWith('s')) return token.slice(0, -1);
    return token;
  });
}

function splitPageIntoChunks(text: string, maxChars = 1100, overlap = 150): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];
  const chunks: string[] = [];
  let start = 0;

  while (start < clean.length && chunks.length < 60) {
    let end = Math.min(clean.length, start + maxChars);
    if (end < clean.length) {
      const windowStart = Math.max(start + Math.floor(maxChars * 0.55), end - 260);
      const slice = clean.slice(windowStart, end);
      const boundaryMatch = [...slice.matchAll(/[.!?;:](\s|$)/g)].pop();
      if (boundaryMatch && boundaryMatch.index !== undefined) {
        end = windowStart + boundaryMatch.index + 1;
      } else {
        const spaceIndex = clean.lastIndexOf(' ', end);
        if (spaceIndex > windowStart) end = spaceIndex;
      }
    }
    const piece = clean.slice(start, end).trim();
    if (piece) chunks.push(piece);
    if (end >= clean.length) break;
    let nextStart = Math.max(end - overlap, start + 1);
    const nextSpace = clean.indexOf(' ', nextStart);
    if (nextSpace >= 0 && nextSpace - nextStart < 30) nextStart = nextSpace + 1;
    start = nextStart;
  }
  return chunks;
}

export function pageTextToChunks(docId: string, page: number, text: string): DocChunk[] {
  return splitPageIntoChunks(text).map((chunkText, index) => ({
    id: `${docId}:${page}:${index}`,
    page,
    text: chunkText,
  }));
}

function reconstructPageText(items: unknown[]): string {
  let output = '';
  let lastY: number | null = null;
  for (const rawItem of items) {
    if (!rawItem || typeof rawItem !== 'object') continue;
    const item = rawItem as { str?: string; transform?: number[]; hasEOL?: boolean };
    if (typeof item.str !== 'string') continue;
    const y = Array.isArray(item.transform) && typeof item.transform[5] === 'number' ? item.transform[5] : null;
    if (lastY !== null && y !== null && Math.abs(y - lastY) > 5) {
      if (output && !output.endsWith('\n')) output += '\n';
    } else if (output && !/[\s\n]$/.test(output) && item.str && !/^[,.;:!?)]/.test(item.str)) {
      output += ' ';
    }
    output += item.str;
    if (item.hasEOL) output += '\n';
    if (y !== null) lastY = y;
  }
  return output.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

export interface PdfExtractionResult {
  pageCount: number;
  chunks: DocChunk[];
  blankPages: number[];
  totalChars: number;
}

export async function extractPdfText(
  file: File,
  docId: string,
  onProgress?: (page: number, total: number) => void,
): Promise<PdfExtractionResult> {
  const pdfjs = await import('pdfjs-dist');
  const workerModule = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = workerModule.default;

  const buffer = await file.arrayBuffer();
  let pdf;
  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buffer) });
  try {
    pdf = await loadingTask.promise;
  } catch (error) {
    if (error instanceof Error && error.name === 'PasswordException') {
      throw new Error('This PDF is password-protected. Remove the password and upload it again.');
    }
    throw new Error('This file could not be read as a PDF. Try exporting it again or upload page images.');
  }

  const pageCount = pdf.numPages;
  if (pageCount > PDF_MAX_PAGES) {
    throw new Error(`This PDF has ${pageCount} pages. Parley can read up to ${PDF_MAX_PAGES} pages at a time. Split the book into chapters and upload one chapter.`);
  }

  const allChunks: DocChunk[] = [];
  const blankPages: number[] = [];
  let totalChars = 0;
  onProgress?.(0, pageCount);

  try {
    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
      if (allChunks.length >= PDF_MAX_CHUNKS) {
        throw new Error(`This PDF has too much text for one upload (more than ${PDF_MAX_CHUNKS} passages). Split it into chapter-sized files.`);
      }
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const pageText = reconstructPageText(content.items as unknown[]);
      page.cleanup();
      if (pageText.replace(/\s/g, '').length < 8) {
        blankPages.push(pageNumber);
      } else {
        totalChars += pageText.length;
        allChunks.push(...pageTextToChunks(docId, pageNumber, pageText));
      }
      if (pageNumber === 1 || pageNumber % 2 === 0 || pageNumber === pageCount) {
        onProgress?.(pageNumber, pageCount);
      }
      if (pageNumber % 6 === 0) {
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
    }
  } finally {
    await loadingTask.destroy().catch(() => undefined);
  }

  return { pageCount, chunks: allChunks.slice(0, PDF_MAX_CHUNKS), blankPages, totalChars };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('That image could not be read. Try another file.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('That image could not be opened. Try a PNG, JPG, or WebP file.'));
    image.src = dataUrl;
  });
}

export async function prepareImage(file: File): Promise<{ dataUrl: string; mime: string; width: number; height: number }> {
  const original = await readFileAsDataUrl(file);
  const image = await loadImageElement(original);
  const scale = Math.min(1, IMAGE_MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));

  if (scale === 1 && file.size <= 900 * 1024 && (file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp')) {
    return { dataUrl: original, mime: file.type, width, height };
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { dataUrl: original, mime: file.type || 'image/png', width, height };
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(image, 0, 0, width, height);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
  return { dataUrl, mime: 'image/jpeg', width, height };
}

export interface RetrievedChunk {
  docId: string;
  docName: string;
  page: number;
  text: string;
  score: number;
}

/**
 * Lightweight TF-IDF style search across locally extracted PDF passages.
 * Only the best matching passages are sent to the AI provider for each turn.
 */
export function retrieveRelevantChunks(
  docs: StudyDoc[],
  query: string,
  topK = 5,
): RetrievedChunk[] {
  const entries: (RetrievedChunk & { tokens: string[] })[] = [];
  for (const doc of docs) {
    if (doc.kind !== 'pdf' || !doc.chunks) continue;
    for (const chunk of doc.chunks) {
      entries.push({
        docId: doc.id,
        docName: doc.name,
        page: chunk.page,
        text: chunk.text,
        score: 0,
        tokens: tokenizeForSearch(chunk.text),
      });
    }
  }
  if (entries.length === 0) return [];

  const queryTokens = Array.from(new Set(tokenizeForSearch(query))).slice(0, 24);
  if (queryTokens.length === 0) return [];

  const df = new Map<string, number>();
  for (const entry of entries) {
    for (const token of new Set(entry.tokens)) {
      df.set(token, (df.get(token) ?? 0) + 1);
    }
  }
  const totalDocs = entries.length;
  const lowerQuery = query.toLowerCase();

  for (const entry of entries) {
    const counts = new Map<string, number>();
    for (const token of entry.tokens) counts.set(token, (counts.get(token) ?? 0) + 1);
    let score = 0;
    for (const token of queryTokens) {
      const tf = counts.get(token) ?? 0;
      if (tf === 0) continue;
      const idf = Math.log(1 + totalDocs / (1 + (df.get(token) ?? 0)));
      score += (1 + Math.log(tf)) * (1 + idf) * (token.length >= 6 ? 1.15 : 1);
    }
    // Small bonus for longer exact phrase matches.
    const queryWords = queryTokens.slice(0, 4).join(' ');
    if (queryWords.length > 8 && entry.text.toLowerCase().includes(queryWords)) score += 1.5;
    if (score === 0 && queryTokens.length > 0 && lowerQuery.length > 12) {
      // Partial prefix match helps with words like "photosynth" or "trigonometr".
      for (const token of queryTokens) {
        if (token.length >= 5 && entry.text.toLowerCase().includes(token.slice(0, Math.max(5, token.length - 2)))) {
          score += 0.8;
        }
      }
    }
    entry.score = score;
  }

  const sorted = entries.filter((entry) => entry.score > 0).sort((a, b) => b.score - a.score);
  const picked: RetrievedChunk[] = [];
  const perPage = new Map<string, number>();
  for (const entry of sorted) {
    if (picked.length >= topK) break;
    const key = `${entry.docId}:${entry.page}`;
    const count = perPage.get(key) ?? 0;
    if (count >= 2) continue;
    perPage.set(key, count + 1);
    picked.push({
      docId: entry.docId,
      docName: entry.docName,
      page: entry.page,
      text: entry.text,
      score: entry.score,
    });
  }
  return picked;
}

export function formatRetrievedContext(chunks: RetrievedChunk[]): string {
  if (chunks.length === 0) return '';
  return chunks
    .map((chunk) => `[Source: ${chunk.docName}, page ${chunk.page}]\n${chunk.text}`)
    .join('\n\n');
}
