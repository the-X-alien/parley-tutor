import { useEffect, useRef } from 'react';
import { AudioLines, Square } from 'lucide-react';
import { LogoMark } from './Logo';
import { BOARD_H, BOARD_W, drawBoard } from '../lib/whiteboard';
import type { BoardCommand } from '../lib/types';

const SAMPLE_COMMANDS: BoardCommand[] = [
  { id: 'h1', author: 'tutor', kind: 'text', x: 84, y: 74, text: 'Warm-up: find x', size: 'lg', color: 'ink' },
  { id: 'h2', author: 'tutor', kind: 'line', x1: 170, y1: 470, x2: 560, y2: 470, color: 'blue' },
  { id: 'h3', author: 'tutor', kind: 'line', x1: 560, y1: 470, x2: 560, y2: 200, color: 'green' },
  { id: 'h4', author: 'tutor', kind: 'line', x1: 560, y1: 200, x2: 170, y2: 470, color: 'ink' },
  { id: 'h5', author: 'tutor', kind: 'line', x1: 522, y1: 470, x2: 522, y2: 432, color: 'red' },
  { id: 'h6', author: 'tutor', kind: 'line', x1: 522, y1: 432, x2: 560, y2: 432, color: 'red' },
  { id: 'h7', author: 'tutor', kind: 'point', x: 522, y: 432, color: 'red' },
  { id: 'h8', author: 'tutor', kind: 'text', x: 350, y: 490, text: '6', size: 'md', color: 'blue' },
  { id: 'h9', author: 'tutor', kind: 'text', x: 590, y: 330, text: '8', size: 'md', color: 'green' },
  { id: 'h10', author: 'tutor', kind: 'text', x: 320, y: 306, text: 'x?', size: 'md', color: 'red' },
  { id: 'h11', author: 'tutor', kind: 'text', x: 672, y: 176, text: 'Which side is across\nfrom the right angle?', size: 'md', color: 'ink' },
  { id: 'h12', author: 'tutor', kind: 'arrow', x1: 678, y1: 286, x2: 610, y2: 336, color: 'red' },
  { id: 'h13', author: 'tutor', kind: 'text', x: 672, y: 498, text: 'A right angle lives here.', size: 'sm', color: 'red' },
  { id: 'h14', author: 'tutor', kind: 'arrow', x1: 656, y1: 500, x2: 572, y2: 458, color: 'red' },
];

export function HeroBoard() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      drawBoard(ctx, SAMPLE_COMMANDS);
      return;
    }

    const reveals = new Map<string, number>();
    SAMPLE_COMMANDS.forEach((command) => reveals.set(command.id, 0));
    let raf = 0;
    let start: number | null = null;
    const stagger = 260;
    const duration = 520;
    const finalHold = 120;

    const tick = (now: number) => {
      if (start === null) start = now;
      const elapsed = now - start;
      SAMPLE_COMMANDS.forEach((command, index) => {
        const local = (elapsed - index * stagger - finalHold) / duration;
        reveals.set(command.id, Math.max(0, Math.min(1, local)));
      });
      drawBoard(ctx, SAMPLE_COMMANDS, reveals);
      const total = SAMPLE_COMMANDS.length * stagger + duration + finalHold;
      if (elapsed < total) {
        raf = requestAnimationFrame(tick);
      } else {
        drawBoard(ctx, SAMPLE_COMMANDS);
      }
    };
    raf = requestAnimationFrame(tick);

    const onFonts = () => {
      if (raf) return;
      drawBoard(ctx, SAMPLE_COMMANDS);
    };
    document.fonts?.ready.then(onFonts).catch(() => undefined);

    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="hero-board">
      <div className="hero-board-card">
        <div className="hero-board-top">
          <span className="hero-board-tag">
            <span className="live-dot" aria-hidden="true" /> Sample whiteboard
          </span>
          <span className="hero-board-topic">Geometry · right triangles</span>
        </div>
        <div className="hero-board-canvas-wrap">
          <canvas
            ref={canvasRef}
            width={BOARD_W}
            height={BOARD_H}
            className="hero-board-canvas"
            role="img"
            aria-label="Sample Parley whiteboard: a right triangle with legs labeled 6 and 8 and a hypotenuse labeled x, with the prompt: which side is across from the right angle?"
          />
        </div>
        <div className="hero-board-footer">
          <span className="hero-board-note">Parley asks. You think. The board keeps the picture.</span>
          <span className="hero-board-mode"><AudioLines size={14} aria-hidden="true" /> Voice on</span>
        </div>
      </div>

      <div className="hero-speech">
        <span className="hero-speech-avatar"><LogoMark size={28} /></span>
        <div className="hero-speech-main">
          <div className="hero-speech-meta">
            <strong>Parley</strong>
            <span className="hero-wave" aria-hidden="true">
              <i /><i /><i /><i /><i />
            </span>
          </div>
          <p>“Nice, you spotted the right angle. Which side is across from it?”</p>
        </div>
      </div>

      <div className="hero-float hero-float--interrupt">
        <span className="hero-float-icon"><Square size={13} fill="currentColor" aria-hidden="true" /></span>
        <span><strong>Interrupt anytime.</strong> Parley stops talking.</span>
      </div>
      <div className="hero-float hero-float--subject">
        <span className="hero-float-emoji" aria-hidden="true">∑</span>
        <span><strong>177 subjects.</strong> One patient tutor.</span>
      </div>
    </div>
  );
}
