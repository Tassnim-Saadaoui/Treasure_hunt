import { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CloudLightning,
  Home,
  Navigation,
  RotateCcw,
  Video,
} from 'lucide-react';
import { motion } from 'motion/react';
import { soundEngine } from '../../../../lib/audio/soundEngine';

interface DroneNavigationPuzzleProps {
  isSolved: boolean;
  onSolve: () => void;
}

type Position = { row: number; column: number };
type Direction = 'up' | 'down' | 'left' | 'right';

const MAZE = [
  '#....S',
  ' #.##..',
  '#.#...',
  '...#.#',
  '.#.#.#',
  'G#....#',
];
const GRID_SIZE = MAZE.length;
// Keep these endpoints fixed: start at the top-right, return to ISSATSo at bottom-left.
const START: Position = { row: 0, column: 5 };
const DESTINATION: Position = { row: 5, column: 0 };

const DIRECTION_OFFSETS: Record<Direction, Position> = {
  up: { row: -1, column: 0 },
  down: { row: 1, column: 0 },
  left: { row: 0, column: -1 },
  right: { row: 0, column: 1 },
};

function positionKey({ row, column }: Position) {
  return `${row},${column}`;
}

function isSamePosition(first: Position, second: Position) {
  return first.row === second.row && first.column === second.column;
}

export function DroneNavigationPuzzle({ isSolved, onSolve }: DroneNavigationPuzzleProps) {
  const [position, setPosition] = useState(START);
  const [visited, setVisited] = useState(() => new Set([positionKey(START)]));
  const [moves, setMoves] = useState(0);
  const [message, setMessage] = useState('');

  const moveDrone = (direction: Direction) => {
    if (isSolved) return;

    const offset = DIRECTION_OFFSETS[direction];
    const nextPosition = {
      row: position.row + offset.row,
      column: position.column + offset.column,
    };

    if (
      nextPosition.row < 0 ||
      nextPosition.row >= GRID_SIZE ||
      nextPosition.column < 0 ||
      nextPosition.column >= GRID_SIZE ||
      MAZE[nextPosition.row][nextPosition.column] === '#'
    ) {
      soundEngine.play('error');
      setMessage('A storm cell blocks that route. Choose another direction.');
      return;
    }

    soundEngine.play('click');
    setPosition(nextPosition);
    setMoves((count) => count + 1);
    setVisited((previous) => new Set(previous).add(positionKey(nextPosition)));
    setMessage(`Drone moved to row ${GRID_SIZE - nextPosition.row}, column ${nextPosition.column + 1}.`);

    if (isSamePosition(nextPosition, DESTINATION)) {
      soundEngine.play('correct');
      setMessage('The drone is back at ISSATSo. Its video is ready to upload.');
      onSolve();
    }
  };

  if (isSolved) {
    return (
      <div className="rounded-2xl border border-emerald-300/30 bg-emerald-950/30 p-5 text-emerald-100" role="status">
        <div className="flex items-start gap-3">
          <Video className="mt-0.5 h-6 w-6 shrink-0 text-emerald-300" />
          <div>
            <p className="font-bold">Mission complete</p>
            <p className="mt-1 text-sm leading-relaxed text-emerald-100/80">
              The drone is back at ISSATSo. Its video is uploaded to the archive computers, where the chatbots can help find Gérard’s nest.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-2xl border border-[#00B8FF]/25 bg-[#071A3B]/75 p-4 sm:p-5">
      <div>
        <h3 className="font-display text-lg font-bold text-white">Fly back to ISSATSo</h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-300">
          Guide the drone from its last position back to ISSATSo. Avoid the red storm cells. When it returns, its saved video can be uploaded to the archive computers.
        </p>
      </div>

      <div
        role="grid"
        aria-label="Drone return route. Start at the top right and guide the drone to ISSATSo at the bottom left."
        className="mx-auto flex w-full max-w-[19rem] flex-col gap-1.5 rounded-2xl border border-white/10 bg-[#041029] p-2.5"
      >
        {Array.from({ length: GRID_SIZE }, (_, row) => (
          <div key={row} role="row" className="grid grid-cols-6 gap-1.5">
            {Array.from({ length: GRID_SIZE }, (_, column) => {
              const cell = { row, column };
              const key = positionKey(cell);
              const tile = MAZE[row][column];
              const isStorm = tile === '#';
              const isStart = tile === 'S';
              const isDestination = tile === 'G';
              const isDroneHere = isSamePosition(cell, position);
              const wasVisited = visited.has(key);

              return (
                <div
                  key={key}
                  role="gridcell"
                  aria-label={
                    isDroneHere
                      ? 'Drone current position'
                      : isDestination
                        ? 'ISSATSo return point'
                        : isStorm
                          ? 'Storm zone'
                          : isStart
                            ? 'Drone starting point'
                          : `Open route${wasVisited ? ', already visited' : ''}`
                  }
                  className={`flex aspect-square items-center justify-center rounded-lg border ${
                    isStorm
                      ? 'border-rose-300/25 bg-rose-950/60 text-rose-300'
                      : isDroneHere
                        ? 'border-cyan-200 bg-cyan-400/20 text-cyan-100 shadow-[0_0_16px_rgba(56,189,248,0.28)]'
                        : isDestination
                          ? 'border-sky-300/60 bg-sky-500/15 text-sky-200'
                          : wasVisited
                            ? 'border-cyan-300/20 bg-cyan-900/35 text-cyan-200/50'
                            : 'border-white/10 bg-white/[0.03] text-white/15'
                  }`}
                >
                  {isDroneHere ? (
                    <motion.span
                      initial={{ scale: 0.7 }}
                      animate={{ scale: [0.9, 1.08, 0.9] }}
                      transition={{ duration: 1.6, repeat: Infinity }}
                    >
                      <Navigation className="h-5 w-5" aria-hidden="true" />
                    </motion.span>
                  ) : isDestination ? (
                    <Home className="h-5 w-5" aria-hidden="true" />
                  ) : isStorm ? (
                    <CloudLightning className="h-5 w-5" aria-hidden="true" />
                  ) : isStart ? (
                    <span className="text-[9px] font-black uppercase tracking-wide">Drone</span>
                  ) : null}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="mx-auto grid w-36 grid-cols-3 gap-2" aria-label="Drone movement controls">
        <span />
        <button
          type="button"
          onClick={() => moveDrone('up')}
          disabled={isSolved}
          aria-label="Move drone north"
          className="flex min-h-11 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/15 disabled:opacity-40"
        >
          <ArrowUp className="h-5 w-5" aria-hidden="true" />
        </button>
        <span />
        <button
          type="button"
          onClick={() => moveDrone('left')}
          disabled={isSolved}
          aria-label="Move drone west"
          className="flex min-h-11 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/15 disabled:opacity-40"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => moveDrone('down')}
          disabled={isSolved}
          aria-label="Move drone south"
          className="flex min-h-11 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/15 disabled:opacity-40"
        >
          <ArrowDown className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => moveDrone('right')}
          disabled={isSolved}
          aria-label="Move drone east"
          className="flex min-h-11 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/15 disabled:opacity-40"
        >
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <p className="text-center text-xs text-slate-400" role="status" aria-live="polite">
        {message || `Moves: ${moves} · Guide the drone back to ISSATSo.`}
      </p>
      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => {
            setPosition(START);
            setVisited(new Set([positionKey(START)]));
            setMoves(0);
            setMessage('Route reset. Guide the drone safely back to ISSATSo.');
            soundEngine.play('click');
          }}
          disabled={moves === 0}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/15 px-3 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Restart route
        </button>
      </div>
    </div>
  );
}
