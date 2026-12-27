import { useRef, type PointerEvent } from 'react';
import type { GridMatrix } from '../../types/graph';
import Node from './Node';

interface GridProps {
  grid: GridMatrix;
  isRunning: boolean;
  handleNodeInteraction: (row: number, col: number) => void;
}

export default function Grid({ grid, isRunning, handleNodeInteraction }: GridProps) {
  const previous = useRef(-1);
  const cols = grid[0].length;

  // Pointer capture keeps a touch drag alive even when it crosses cell boundaries.
  function paint(event: PointerEvent<HTMLDivElement>) {
    if (isRunning || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const row = Math.floor((event.clientY - rect.top) * grid.length / rect.height);
    const col = Math.floor((event.clientX - rect.left) * cols / rect.width);
    if (!grid[row]?.[col] || previous.current === row * cols + col) return;
    previous.current = row * cols + col;
    handleNodeInteraction(row, col);
  }

  return (
    <div
      className="grid w-full shrink-0 touch-none select-none"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, maxWidth: 'min(1100px, 100dvh)' }}
      role="group"
      aria-label="Pathfinding grid. Navigate with arrow keys and edit with Enter or Space."
      onPointerDown={e => {
        if (isRunning || !e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        previous.current = -1;
        paint(e);
      }}
      onPointerMove={paint}
      onClick={e => {
        if (isRunning || e.detail !== 0) return;
        const i = Number((e.target as HTMLButtonElement).value);
        if (Number.isInteger(i)) handleNodeInteraction(Math.floor(i / cols), i % cols);
      }}
      onKeyDown={e => {
        const i = Number((e.target as HTMLButtonElement).value);
        const delta: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols };
        if (!(e.key in delta)) return;
        e.preventDefault();
        const next = e.currentTarget.children[i + delta[e.key]] as HTMLButtonElement | undefined;
        next?.focus();
      }}
    >
      {grid.flatMap(row => row.map(({ row, col, type }) => (
        <Node key={row * cols + col} row={row} col={col} type={type} index={row * cols + col} />
      )))}
    </div>
  );
}
