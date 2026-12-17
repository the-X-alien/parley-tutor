// Generates deterministic upload fixtures for the Parley tests.
// Run with: npm run fixtures
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

const outDir = path.resolve('tests/fixtures');
fs.mkdirSync(outDir, { recursive: true });

// ---------- 1. A multi-page PDF "textbook" ----------
const pdf = await PDFDocument.create();
pdf.setTitle('Algebra and Geometry Review');
pdf.setAuthor('Parley test fixture');
const font = await pdfDocFont(pdf);

const pages = [
  {
    title: 'Chapter 1: Course Overview',
    lines: [
      'This review book covers the algebra and geometry ideas used in a ninth grade course.',
      'Each chapter begins with a short summary, then worked examples, then practice exercises.',
      'Read each example with a pencil in hand. Write down the step you would try before reading the solution.',
      'The answer key is at the back of the book. Ask your tutor to explain a step instead of copying answers.',
      'Chapter 2 reviews right triangles. Chapter 6 reviews linear equations and slope.',
    ],
  },
  {
    title: 'Chapter 7: Right Triangles and the Pythagorean Theorem',
    lines: [
      'A right triangle has one angle that measures exactly 90 degrees. The two sides that form the right angle are called the legs.',
      'The side across from the right angle is the hypotenuse. It is always the longest side of a right triangle.',
      'The Pythagorean theorem states that in a right triangle, the sum of the squares of the legs equals the square of the hypotenuse.',
      'In symbols, a squared plus b squared equals c squared, where c is the length of the hypotenuse.',
      'Example: if the legs are 3 and 4, then 3 squared is 9 and 4 squared is 16. Their sum is 25, so the hypotenuse is the square root of 25, which is 5.',
      'A common mistake is to add the legs before squaring them. Always square first, then add.',
      'The converse is also true: if the three sides satisfy a squared plus b squared equals c squared, then the triangle is a right triangle.',
    ],
  },
  {
    title: 'Chapter 3: Fractions and Ratios',
    lines: [
      'A fraction names part of a whole. The top number is the numerator and the bottom number is the denominator.',
      'To add fractions with unlike denominators, first rewrite them with a common denominator.',
      'A ratio compares two quantities. A rate is a ratio that compares different units, such as miles per hour.',
      'Simplify a fraction by dividing the numerator and the denominator by their greatest common factor.',
      'Practice: one half plus one third equals five sixths.',
    ],
  },
  {
    title: 'Chapter 4: Slope and Graphs',
    lines: [
      'The slope of a line is the ratio of the vertical change to the horizontal change between two points.',
      'In the equation y equals m x plus b, the letter m is the slope and b is the y intercept.',
      'A positive slope rises from left to right. A negative slope falls from left to right.',
      'Parallel lines have equal slopes. Perpendicular lines have slopes whose product is negative one.',
      'Plot two points, count the rise and the run, then write the ratio in simplest form.',
    ],
  },
  {
    title: 'Chapter 5: Study Skills',
    lines: [
      'Short daily practice beats one long session at the end of the week.',
      'Explain each idea out loud in your own words. If you cannot explain it simply, you have found the part to review.',
      'Keep a list of the mistakes you make. Look at that list before the next quiz.',
      'Sleep helps memory. Study a little, then rest.',
    ],
  },
  {
    title: 'Chapter 6: Linear Equations',
    lines: [
      'To solve a two step equation, undo addition or subtraction first, then undo multiplication or division.',
      'Example: solve 2x plus 5 equals 23. Subtract 5 from both sides to get 2x equals 18, then divide both sides by 2 to get x equals 9.',
      'Check your answer by substituting it back into the original equation: 2 times 9 plus 5 equals 23.',
      'If variables appear on both sides, collect the variable terms on one side and the numbers on the other.',
      'Example: solve 5x minus 4 equals 3x plus 8. Subtract 3x to get 2x minus 4 equals 8. Add 4 to get 2x equals 12. Divide by 2 to get x equals 6.',
    ],
  },
];

for (const pageData of pages) {
  const page = pdf.addPage([612, 792]);
  let y = 740;
  page.drawText(pageData.title, { x: 56, y, size: 16, font, color: rgb(0.06, 0.1, 0.23) });
  y -= 34;
  for (const line of pageData.lines) {
    const wrapped = wrap(line, 86);
    for (const row of wrapped) {
      page.drawText(row, { x: 56, y, size: 11.5, font, color: rgb(0.12, 0.16, 0.26) });
      y -= 18;
    }
    y -= 8;
  }
  page.drawText('Page ' + (pdf.getPageCount()), { x: 56, y: 40, size: 9, font, color: rgb(0.4, 0.45, 0.55) });
}

const pdfBytes = await pdf.save();
fs.writeFileSync(path.join(outDir, 'algebra-textbook.pdf'), pdfBytes);

async function pdfDocFont(doc) {
  return doc.embedFont(StandardFonts.Helvetica);
}

function wrap(text, maxChars) {
  const words = text.split(/\s+/);
  const lines = [];
  let current = '';
  for (const word of words) {
    if ((current + ' ' + word).trim().length > maxChars) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = `${current} ${word}`.trim();
    }
  }
  if (current) lines.push(current);
  return lines;
}

// ---------- 2. A small PNG "photo of homework" ----------
function crc32(buffer) {
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    crc ^= buffer[i];
    for (let j = 0; j < 8; j += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function makePng(width, height) {
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (width * 3 + 1);
    raw[rowStart] = 0;
    for (let x = 0; x < width; x += 1) {
      const i = rowStart + 1 + x * 3;
      let r = 252;
      let g = 250;
      let b = 242;
      // notebook lines
      if (y % 26 > 22) { r = 190; g = 210; b = 245; }
      // "triangle" drawing
      const inTriangle =
        x > 50 && x < 270 && y > 30 && y < 170 &&
        y > 170 - (x - 50) * (140 / 220) * 0.95 - 14 &&
        y < 168;
      if (inTriangle) { r = 42; g = 77; b = 245; }
      // a red "x" mark near the triangle
      if (x > 200 && x < 240 && y > 90 && y < 130 && Math.abs((x - 200) - (y - 90)) < 9) { r = 255; g = 107; b = 87; }
      if (x > 200 && x < 240 && y > 90 && y < 130 && Math.abs((x - 240) + (y - 90)) < 9) { r = 255; g = 107; b = 87; }
      raw[i] = r;
      raw[i + 1] = g;
      raw[i + 2] = b;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

fs.writeFileSync(path.join(outDir, 'homework.png'), makePng(320, 200));

// ---------- 3. An oversized fake image (for the size-limit check) ----------
fs.writeFileSync(path.join(outDir, 'notes.txt'), 'This is a plain text file, not a PDF or image.\n');

console.log('Fixtures written to', outDir);
console.log('  algebra-textbook.pdf', fs.statSync(path.join(outDir, 'algebra-textbook.pdf')).size, 'bytes');
console.log('  homework.png', fs.statSync(path.join(outDir, 'homework.png')).size, 'bytes');
console.log('  notes.txt', fs.statSync(path.join(outDir, 'notes.txt')).size, 'bytes');
