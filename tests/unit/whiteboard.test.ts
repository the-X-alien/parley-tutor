import { describe, expect, it } from 'vitest';
import {
  boardTextSummary,
  boardToPlainList,
  commandFromStep,
  hitTestCommand,
} from '../../src/lib/whiteboard';
import type { BoardCommand } from '../../src/lib/types';

describe('whiteboard commands', () => {
  it('tags tutor steps with a turn id and tutor author', () => {
    const command = commandFromStep({ kind: 'line', x1: 0, y1: 0, x2: 100, y2: 50, color: 'blue' }, 2, 'turn-9');
    expect(command).toMatchObject({
      id: 'turn-9_step2',
      author: 'tutor',
      kind: 'line',
      x1: 0,
      y1: 0,
      x2: 100,
      y2: 50,
      color: 'blue',
    });
  });

  it('hit-tests lines by distance to the segment', () => {
    const line = commandFromStep({ kind: 'line', x1: 100, y1: 100, x2: 300, y2: 100 }, 0, 't');
    expect(hitTestCommand(line, 200, 110)).toBe(true);
    expect(hitTestCommand(line, 200, 160)).toBe(false);
    expect(hitTestCommand(line, 340, 100, 10)).toBe(false);
  });

  it('hit-tests circles on the ring and inside, and points nearby', () => {
    const circle: BoardCommand = { id: 'c1', author: 'tutor', kind: 'circle', cx: 200, cy: 200, r: 50 };
    expect(hitTestCommand(circle, 250, 200)).toBe(true);
    expect(hitTestCommand(circle, 210, 200)).toBe(true);
    expect(hitTestCommand(circle, 400, 400)).toBe(false);

    const point: BoardCommand = { id: 'p1', author: 'tutor', kind: 'point', x: 50, y: 50 };
    expect(hitTestCommand(point, 55, 55)).toBe(true);
    expect(hitTestCommand(point, 200, 200)).toBe(false);
  });

  it('hit-tests student pen strokes', () => {
    const pen: BoardCommand = {
      id: 'pen-1',
      author: 'student',
      kind: 'pen',
      color: 'red',
      points: [
        [10, 10],
        [40, 10],
        [70, 10],
      ],
    };
    expect(hitTestCommand(pen, 55, 20)).toBe(true);
    expect(hitTestCommand(pen, 55, 120)).toBe(false);
  });
});

describe('whiteboard text helpers', () => {
  const commands: BoardCommand[] = [
    { id: '1', author: 'tutor', kind: 'text', text: 'Find x', x: 10, y: 10 },
    { id: '2', author: 'tutor', kind: 'line', x1: 0, y1: 0, x2: 10, y2: 10, label: 'base' },
    { id: '3', author: 'student', kind: 'pen', points: [[0, 0], [5, 5]] },
    { id: '4', author: 'tutor', kind: 'point', x: 100, y: 100, label: 'right angle' },
  ];

  it('summarizes the visible text and labels for the tutor prompt', () => {
    expect(boardTextSummary(commands)).toBe('Find x | base | right angle');
    expect(boardTextSummary(commands, 2)).toBe('Find x | base');
    expect(boardTextSummary([])).toBe('');
  });

  it('lists board items in plain language', () => {
    expect(boardToPlainList(commands)).toEqual(['Find x', 'line: base', 'student drawing', 'point: right angle']);
    expect(boardToPlainList([])).toEqual([]);
  });
});
