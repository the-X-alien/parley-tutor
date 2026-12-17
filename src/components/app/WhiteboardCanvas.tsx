import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { Eraser, PenLine, Trash2, Undo2 } from 'lucide-react';
import type { BoardColor, BoardCommand } from '../../lib/types';
import {
  BOARD_H,
  BOARD_PALETTE,
  BOARD_W,
  STUDENT_COLORS,
  boardToPlainList,
  drawBoard,
  drawBoardCommand,
  exportBoardSnapshot,
  hitTestCommand,
} from '../../lib/whiteboard';
import { clamp, uid } from '../../lib/utils';

export interface WhiteboardHandle {
  exportSnapshot: () => string | null;
}

interface WhiteboardCanvasProps {
  commands: BoardCommand[];
  readOnly?: boolean;
  animate?: boolean;
  onAddCommand?: (command: BoardCommand) => void;
  onErase?: (commandId: string) => void;
  onUndo?: () => void;
  onClear?: () => void;
}

interface DraftStroke {
  points: [number, number][];
}

const ANIM_STAGGER_MS = 110;
const ANIM_DURATION_MS = 380;

export const WhiteboardCanvas = forwardRef<WhiteboardHandle, WhiteboardCanvasProps>(
  function WhiteboardCanvas(
    { commands, readOnly = false, animate = false, onAddCommand, onErase, onUndo, onClear },
    ref,
  ) {
    const wrapRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const commandsRef = useRef(commands);
    commandsRef.current = commands;

    const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
    const [color, setColor] = useState<BoardColor>('blue');
    const colorRef = useRef<BoardColor>(color);
    colorRef.current = color;
    const pointerDownRef = useRef(false);
    const draftRef = useRef<DraftStroke | null>(null);
    const erasedRef = useRef<Set<string> | null>(null);
    const revealsRef = useRef<Map<string, number>>(new Map());
    const seenIdsRef = useRef<Set<string>>(new Set());
    const firstRenderRef = useRef(true);
    const rafRef = useRef<number | null>(null);

    useImperativeHandle(
      ref,
      () => ({
        exportSnapshot: () => exportBoardSnapshot(commandsRef.current),
      }),
      [],
    );

    const paint = useCallback(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const scaleX = canvas.width / BOARD_W;
      const scaleY = canvas.height / BOARD_H;
      if (scaleX <= 0 || scaleY <= 0) return;
      ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
      const reveals = revealsRef.current.size > 0 ? revealsRef.current : undefined;
      drawBoard(ctx, commandsRef.current, reveals);
      const draft = draftRef.current;
      if (draft && draft.points.length > 0) {
        const points: [number, number][] =
          draft.points.length === 1
            ? [draft.points[0], [draft.points[0][0] + 0.6, draft.points[0][1] + 0.6]]
            : draft.points;
        const draftCommand: BoardCommand = {
          id: 'draft',
          author: 'student',
          kind: 'pen',
          points,
          color: colorRef.current,
        };
        drawBoardCommand(ctx, draftCommand, 1);
      }
    }, []);

    // Keep the canvas backing store sharp at its displayed size.
    useEffect(() => {
      const wrap = wrapRef.current;
      const canvas = canvasRef.current;
      if (!wrap || !canvas) return;
      const resize = () => {
        const width = Math.max(220, Math.round(wrap.clientWidth));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const nextWidth = Math.round(width * dpr);
        const nextHeight = Math.round(width * (BOARD_H / BOARD_W) * dpr);
        if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
          canvas.width = nextWidth;
          canvas.height = nextHeight;
        }
        paint();
      };
      resize();
      let observer: ResizeObserver | null = null;
      if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(resize);
        observer.observe(wrap);
      } else {
        window.addEventListener('resize', resize);
      }
      return () => {
        observer?.disconnect();
        window.removeEventListener('resize', resize);
      };
    }, [paint]);

    // Draw all commands, and animate new tutor steps when requested.
    useEffect(() => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      const seen = seenIdsRef.current;
      const currentIds = new Set(commands.map((command) => command.id));
      for (const id of Array.from(seen)) {
        if (!currentIds.has(id)) seen.delete(id);
      }
      const newIds: string[] = [];
      for (const command of commands) {
        if (!seen.has(command.id)) {
          seen.add(command.id);
          newIds.push(command.id);
        }
      }

      const reduceMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (firstRenderRef.current) {
        firstRenderRef.current = false;
        revealsRef.current = new Map();
        paint();
        return;
      }

      if (!animate || reduceMotion || newIds.length === 0) {
        revealsRef.current = new Map();
        paint();
        return;
      }

      const newTutor = commands.filter(
        (command) => newIds.includes(command.id) && command.author === 'tutor',
      );
      if (newTutor.length === 0) {
        revealsRef.current = new Map();
        paint();
        return;
      }

      const reveals = new Map<string, number>();
      newTutor.forEach((command) => reveals.set(command.id, 0));
      revealsRef.current = reveals;
      const start = performance.now();
      const tick = (now: number) => {
        let allDone = true;
        newTutor.forEach((command, index) => {
          const local = (now - start - index * ANIM_STAGGER_MS) / ANIM_DURATION_MS;
          const progress = clamp(local, 0, 1);
          reveals.set(command.id, progress);
          if (progress < 1) allDone = false;
        });
        paint();
        if (!allDone) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
          revealsRef.current = new Map();
          paint();
        }
      };
      rafRef.current = requestAnimationFrame(tick);

      return () => {
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
      };
    }, [commands, animate, paint]);

    useEffect(() => {
      return () => {
        if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      };
    }, []);

    const pointFromEvent = (event: ReactPointerEvent<HTMLCanvasElement>): [number, number] => {
      const rect = event.currentTarget.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / Math.max(1, rect.width)) * BOARD_W;
      const y = ((event.clientY - rect.top) / Math.max(1, rect.height)) * BOARD_H;
      return [clamp(x, 0, BOARD_W), clamp(y, 0, BOARD_H)];
    };

    const eraseAt = (x: number, y: number) => {
      if (!erasedRef.current) erasedRef.current = new Set();
      for (let i = commandsRef.current.length - 1; i >= 0; i -= 1) {
        const command = commandsRef.current[i];
        if (erasedRef.current.has(command.id)) continue;
        if (hitTestCommand(command, x, y, 24)) {
          erasedRef.current.add(command.id);
          onErase?.(command.id);
          break;
        }
      }
    };

    const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
      if (readOnly) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      event.preventDefault();
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // pointer capture is not available in every environment
      }
      pointerDownRef.current = true;
      const point = pointFromEvent(event);
      if (tool === 'eraser') {
        erasedRef.current = new Set();
        eraseAt(point[0], point[1]);
      } else {
        draftRef.current = { points: [point] };
        paint();
      }
    };

    const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
      if (readOnly || !pointerDownRef.current) return;
      const point = pointFromEvent(event);
      if (tool === 'eraser') {
        eraseAt(point[0], point[1]);
        return;
      }
      const draft = draftRef.current;
      if (!draft) return;
      const last = draft.points[draft.points.length - 1];
      if (Math.hypot(point[0] - last[0], point[1] - last[1]) < 2.2) return;
      if (draft.points.length < 120) draft.points.push(point);
      paint();
    };

    const finishPointer = (event: ReactPointerEvent<HTMLCanvasElement>, commit: boolean) => {
      if (readOnly || !pointerDownRef.current) return;
      pointerDownRef.current = false;
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // ignore
      }
      if (tool === 'eraser') {
        erasedRef.current = null;
        return;
      }
      const draft = draftRef.current;
      draftRef.current = null;
      if (!commit || !draft) {
        paint();
        return;
      }
      let points = draft.points;
      if (points.length === 1) {
        const [x, y] = points[0];
        points = [
          [x, y],
          [x + 0.6, y + 0.6],
        ];
      }
      const command: BoardCommand = {
        id: uid('pen'),
        author: 'student',
        kind: 'pen',
        points,
        color: colorRef.current,
      };
      paint();
      onAddCommand?.(command);
    };

    const chooseTool = (next: 'pen' | 'eraser') => {
      draftRef.current = null;
      pointerDownRef.current = false;
      setTool(next);
      paint();
    };

    const textItems = boardToPlainList(commands);
    const canvasLabel = readOnly
      ? `Whiteboard with ${commands.length} mark${commands.length === 1 ? '' : 's'}. ${textItems.slice(0, 8).join('; ') || 'Blank board.'}`
      : `Shared whiteboard with ${commands.length} mark${commands.length === 1 ? '' : 's'}. Choose a pen color or eraser above, then draw or touch inside the board. ${textItems.slice(0, 6).join('; ')}`;

    return (
      <div className={`whiteboard ${readOnly ? 'whiteboard--readonly' : ''}`.trim()}>
        {!readOnly && (
          <div className="wb-toolbar" role="toolbar" aria-label="Whiteboard tools">
            <div className="wb-tool-group">
              <button
                type="button"
                className={`wb-tool-btn ${tool === 'pen' ? 'is-active' : ''}`}
                aria-pressed={tool === 'pen'}
                onClick={() => chooseTool('pen')}
                title="Draw with a pen"
              >
                <PenLine size={17} aria-hidden="true" /> Draw
              </button>
              <button
                type="button"
                className={`wb-tool-btn ${tool === 'eraser' ? 'is-active' : ''}`}
                aria-pressed={tool === 'eraser'}
                onClick={() => chooseTool('eraser')}
                title="Erase marks you touch"
              >
                <Eraser size={17} aria-hidden="true" /> Erase
              </button>
            </div>
            <div className="wb-tool-group wb-colors" role="group" aria-label="Pen color">
              {STUDENT_COLORS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={`wb-color ${color === item.value && tool === 'pen' ? 'is-active' : ''}`}
                  style={{ backgroundColor: BOARD_PALETTE[item.value] }}
                  aria-label={`${item.label} pen`}
                  aria-pressed={color === item.value && tool === 'pen'}
                  title={item.label}
                  onClick={() => {
                    setColor(item.value);
                    chooseTool('pen');
                  }}
                />
              ))}
            </div>
            <div className="wb-tool-group wb-tool-group--right">
              <button
                type="button"
                className="wb-tool-btn wb-tool-icon"
                onClick={onUndo}
                disabled={!onUndo}
                aria-label="Undo last mark"
                title="Undo last mark"
              >
                <Undo2 size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="wb-tool-btn wb-tool-icon wb-tool-danger"
                onClick={onClear}
                disabled={!onClear || commands.length === 0}
                aria-label="Clear board (you can undo this)"
                title="Clear board (you can undo this)"
              >
                <Trash2 size={17} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
        <div className="wb-canvas-wrap" ref={wrapRef}>
          <canvas
            ref={canvasRef}
            className="wb-canvas"
            data-testid="whiteboard-canvas"
            data-board-count={commands.length}
            role="img"
            aria-label={canvasLabel}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={(event) => finishPointer(event, true)}
            onPointerCancel={(event) => finishPointer(event, false)}
          />
          {!readOnly && commands.length === 0 && (
            <div className="wb-empty-overlay" aria-hidden="true">
              <span>Parley sketches here as it talks.</span>
              <span>You can draw too.</span>
            </div>
          )}
        </div>
        {textItems.length > 0 && (
          <details className="wb-text-list">
            <summary>Text on this board ({textItems.length})</summary>
            <p>{textItems.join(' • ')}</p>
          </details>
        )}
      </div>
    );
  },
);
