import type { BoardColor, BoardCommand, TutorBoardStep } from './types';
import { clamp } from './utils';

export const BOARD_W = 1000;
export const BOARD_H = 640;
export const BOARD_BG = '#FCFCF7';

export const BOARD_PALETTE: Record<BoardColor, string> = {
  ink: '#14213D',
  blue: '#2B4DF7',
  red: '#D94132',
  green: '#0E8A5F',
  amber: '#A96900',
};

export const STUDENT_COLORS: { value: BoardColor; label: string }[] = [
  { value: 'ink', label: 'Ink' },
  { value: 'blue', label: 'Blue' },
  { value: 'red', label: 'Red pen' },
  { value: 'green', label: 'Green' },
];

function colorOf(color?: BoardColor): string {
  return BOARD_PALETTE[color ?? 'ink'] ?? BOARD_PALETTE.ink;
}

function withAlpha(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function drawBackground(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = BOARD_BG;
  ctx.fillRect(0, 0, BOARD_W, BOARD_H);

  // Dot grid, like a clean sheet of graph paper.
  ctx.fillStyle = 'rgba(20, 33, 61, 0.11)';
  for (let x = 25; x < BOARD_W; x += 25) {
    for (let y = 25; y < BOARD_H; y += 25) {
      ctx.beginPath();
      ctx.arc(x, y, 1.15, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // A quiet notebook margin on the left.
  ctx.strokeStyle = 'rgba(217, 65, 50, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 0);
  ctx.lineTo(46, BOARD_H);
  ctx.stroke();
}

function lineWidthFor(kind: string): number {
  if (kind === 'pen') return 4.2;
  if (kind === 'curve') return 4;
  return 3.8;
}

function traceSmoothPath(ctx: CanvasRenderingContext2D, points: [number, number][]): void {
  if (points.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  if (points.length === 1) return;
  if (points.length === 2) {
    ctx.lineTo(points[1][0], points[1][1]);
    return;
  }
  for (let i = 1; i < points.length - 1; i += 1) {
    const current = points[i];
    const next = points[i + 1];
    const midX = (current[0] + next[0]) / 2;
    const midY = (current[1] + next[1]) / 2;
    ctx.quadraticCurveTo(current[0], current[1], midX, midY);
  }
  const last = points[points.length - 1];
  ctx.lineTo(last[0], last[1]);
}

function partialPoints(points: [number, number][], t: number): [number, number][] {
  if (t >= 1) return points;
  if (t <= 0 || points.length < 2) return points.length ? [points[0]] : [];
  let total = 0;
  const lengths: number[] = [];
  for (let i = 1; i < points.length; i += 1) {
    const dx = points[i][0] - points[i - 1][0];
    const dy = points[i][1] - points[i - 1][1];
    const len = Math.hypot(dx, dy);
    lengths.push(len);
    total += len;
  }
  const target = total * t;
  let travelled = 0;
  const out: [number, number][] = [points[0]];
  for (let i = 1; i < points.length; i += 1) {
    const len = lengths[i - 1];
    if (travelled + len <= target) {
      out.push(points[i]);
      travelled += len;
    } else {
      const remaining = Math.max(0, target - travelled);
      const ratio = len === 0 ? 0 : remaining / len;
      const x = points[i - 1][0] + (points[i][0] - points[i - 1][0]) * ratio;
      const y = points[i - 1][1] + (points[i][1] - points[i - 1][1]) * ratio;
      out.push([x, y]);
      break;
    }
  }
  return out;
}

function drawLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  align: CanvasTextAlign = 'left',
): void {
  ctx.save();
  ctx.font = '700 18px "Atkinson Hyperlegible", "Bricolage Grotesque", sans-serif';
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(252, 252, 247, 0.94)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }
    let line = '';
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth || !line) {
        line = candidate;
      } else {
        lines.push(line);
        line = word;
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

function fontSizeFor(size?: 'sm' | 'md' | 'lg'): number {
  if (size === 'sm') return 20;
  if (size === 'lg') return 40;
  return 28;
}

export function drawBoardCommand(
  ctx: CanvasRenderingContext2D,
  command: BoardCommand,
  reveal = 1,
): void {
  const t = clamp(reveal, 0, 1);
  if (t <= 0) return;
  const color = colorOf(command.color);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (command.kind === 'line' || command.kind === 'arrow') {
    const x1 = command.x1 ?? 0;
    const y1 = command.y1 ?? 0;
    const x2 = command.x2 ?? 0;
    const y2 = command.y2 ?? 0;
    const ex = x1 + (x2 - x1) * t;
    const ey = y1 + (y2 - y1) * t;
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidthFor(command.kind);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    if (command.kind === 'arrow' && t > 0.2) {
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const head = 15;
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex - head * Math.cos(angle - Math.PI / 6), ey - head * Math.sin(angle - Math.PI / 6));
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex - head * Math.cos(angle + Math.PI / 6), ey - head * Math.sin(angle + Math.PI / 6));
      ctx.stroke();
    }
    if (command.label && t > 0.55) {
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const offsetX = Math.sin(angle) * 20 * (Math.cos(angle) >= 0 ? 1 : -1);
      const offsetY = -Math.cos(angle) * 20;
      ctx.globalAlpha = clamp((t - 0.55) / 0.3, 0, 1);
      drawLabel(ctx, command.label, clamp(mx + offsetX, 50, 950), clamp(my + offsetY, 20, 620), color, 'center');
    }
  } else if (command.kind === 'curve' || command.kind === 'pen') {
    const points = command.points ?? [];
    if (points.length >= 2) {
      const shown = partialPoints(points, t);
      ctx.strokeStyle = color;
      ctx.lineWidth = typeof (command as BoardCommand & { width?: number }).width === 'number'
        ? (command as BoardCommand & { width?: number }).width!
        : lineWidthFor(command.kind);
      traceSmoothPath(ctx, shown);
      ctx.stroke();
    }
  } else if (command.kind === 'text') {
    const x = clamp(command.x ?? 60, 10, 980);
    const y = clamp(command.y ?? 80, 10, 630);
    const size = fontSizeFor(command.size);
    const weight = command.size === 'lg' ? 700 : 600;
    ctx.font = `${weight} ${size}px "Bricolage Grotesque", "Atkinson Hyperlegible", sans-serif`;
    ctx.fillStyle = color;
    ctx.textBaseline = 'top';
    ctx.globalAlpha = t;
    const maxWidth = Math.max(180, 950 - x);
    const lines = wrapLines(ctx, command.text ?? command.label ?? '', maxWidth);
    const lineHeight = Math.round(size * 1.28);
    lines.forEach((line, index) => {
      ctx.fillText(line, x, y + index * lineHeight);
    });
  } else if (command.kind === 'rect') {
    const x = command.x ?? 80;
    const y = command.y ?? 80;
    const w = command.w ?? 200;
    const h = command.h ?? 100;
    ctx.globalAlpha = t;
    ctx.fillStyle = withAlpha(color, 0.07);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 14);
    ctx.fill();
    ctx.stroke();
    if (command.label) {
      drawLabel(ctx, command.label, x + 16, y + 26, color, 'left');
    }
  } else if (command.kind === 'circle') {
    const cx = command.cx ?? 200;
    const cy = command.cy ?? 200;
    const r = command.r ?? 60;
    ctx.globalAlpha = t;
    ctx.fillStyle = withAlpha(color, 0.06);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (command.label) {
      drawLabel(ctx, command.label, cx, cy, color, 'center');
    }
  } else if (command.kind === 'point') {
    const x = command.x ?? 100;
    const y = command.y ?? 100;
    ctx.globalAlpha = t;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = BOARD_BG;
    ctx.lineWidth = 2;
    ctx.stroke();
    if (command.label) {
      drawLabel(ctx, command.label, x + 13, y - 12, color, 'left');
    }
  }
  ctx.restore();
}

export function drawBoard(
  ctx: CanvasRenderingContext2D,
  commands: BoardCommand[],
  reveals?: Map<string, number>,
): void {
  ctx.save();
  ctx.clearRect(0, 0, BOARD_W, BOARD_H);
  drawBackground(ctx);
  ctx.restore();
  for (const command of commands) {
    drawBoardCommand(ctx, command, reveals?.get(command.id) ?? 1);
  }
}

export function commandFromStep(step: TutorBoardStep, index: number, turnId: string): BoardCommand {
  return {
    ...step,
    id: `${turnId}_step${index}`,
    author: 'tutor',
  };
}

export function exportBoardSnapshot(commands: BoardCommand[], scale = 1.5): string | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(BOARD_W * scale);
  canvas.height = Math.round(BOARD_H * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  drawBoard(ctx, commands);
  try {
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

function distanceToSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (dx === 0 && dy === 0) return Math.hypot(px - x1, py - y1);
  const t = clamp(((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy), 0, 1);
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

export function hitTestCommand(command: BoardCommand, x: number, y: number, radius = 24): boolean {
  if (command.kind === 'line' || command.kind === 'arrow') {
    return distanceToSegment(x, y, command.x1 ?? 0, command.y1 ?? 0, command.x2 ?? 0, command.y2 ?? 0) <= radius + 3;
  }
  if (command.kind === 'curve' || command.kind === 'pen') {
    const points = command.points ?? [];
    for (let i = 1; i < points.length; i += 1) {
      if (distanceToSegment(x, y, points[i - 1][0], points[i - 1][1], points[i][0], points[i][1]) <= radius) {
        return true;
      }
    }
    return false;
  }
  if (command.kind === 'point') {
    return Math.hypot(x - (command.x ?? 0), y - (command.y ?? 0)) <= radius + 8;
  }
  if (command.kind === 'circle') {
    const cx = command.cx ?? 0;
    const cy = command.cy ?? 0;
    const r = command.r ?? 0;
    const dist = Math.hypot(x - cx, y - cy);
    return dist <= r + radius || Math.abs(dist - r) <= radius;
  }
  if (command.kind === 'rect') {
    const rx = command.x ?? 0;
    const ry = command.y ?? 0;
    const rw = command.w ?? 0;
    const rh = command.h ?? 0;
    return x >= rx - radius && x <= rx + rw + radius && y >= ry - radius && y <= ry + rh + radius;
  }
  if (command.kind === 'text') {
    const tx = command.x ?? 0;
    const ty = command.y ?? 0;
    const fs = fontSizeFor(command.size);
    const text = command.text ?? command.label ?? '';
    const width = Math.min(900, Math.max(120, text.length * fs * 0.52));
    const height = Math.max(fs * 1.3, Math.ceil(text.length / Math.max(8, Math.floor(760 / (fs * 0.52)))) * fs * 1.3);
    return x >= tx - radius && x <= tx + width + radius && y >= ty - radius && y <= ty + height + radius;
  }
  return false;
}

export function boardTextSummary(commands: BoardCommand[], maxItems = 16): string {
  const pieces: string[] = [];
  for (const command of commands) {
    const text = (command.text ?? command.label ?? '').trim();
    if (text) pieces.push(text);
    if (pieces.length >= maxItems) break;
  }
  return pieces.join(' | ');
}

export function boardToPlainList(commands: BoardCommand[]): string[] {
  const items: string[] = [];
  for (const command of commands) {
    if (command.kind === 'text' && command.text) items.push(command.text);
    else if (command.label) items.push(`${command.kind}: ${command.label}`);
    else if (command.kind === 'curve' || command.kind === 'pen') items.push(command.author === 'student' ? 'student drawing' : 'curve');
    else if (command.kind === 'line' || command.kind === 'arrow') items.push(command.kind);
  }
  return items;
}
