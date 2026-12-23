import { useLayoutEffect, useRef, useState } from 'react';
import type { BoardCell } from '../../content/types';
import type { PathCoord, PlayerRole, TileType } from '../../types';
import {
  Bomb,
  Flame,
  Gift,
  Heart,
  Play,
  Skull,
  Sparkles,
  Star,
  Trophy,
  User,
  UserRound,
  Zap
} from 'lucide-react';

export interface BoardToken {
  seat: 0 | 1;
  name: string;
  color: string;
  role: PlayerRole;
  position: number;
}

export interface FlyingBoardProps {
  mode: 'classic' | 'advanced';
  rows: number;
  boardSize: number;
  classic?: {
    boardMap: TileType[];
    pathCoords: PathCoord[];
  };
  advanced?: {
    cells: BoardCell[];
  };
  tokens: BoardToken[];
  activeSeat: 0 | 1;
  landingIndex?: number | null;
}

interface VisualCell {
  index: number;
  row: number;
  col: number;
  type: string;
  isStart: boolean;
  isFinish: boolean;
}

const BOARD_GAP = 6;

const typeTone: Record<string, string> = {
  start: 'border-white/15 bg-white/10 text-white/80',
  finish: 'border-[#FFD60A]/35 bg-[#2F2A12] text-[#FFD60A]',
  truth: 'border-[#64D2FF]/25 bg-[#102B3A] text-[#64D2FF]',
  dare: 'border-[#FF9F0A]/25 bg-[#35230A] text-[#FF9F0A]',
  kiss: 'border-[#FF8FB1]/25 bg-[#301B2B] text-[#FF8FB1]',
  hug: 'border-[#FF8FB1]/25 bg-[#301B2B] text-[#FF8FB1]',
  reward: 'border-[#FFD60A]/25 bg-[#2B260E] text-[#FFD60A]',
  punishment: 'border-[#BF5AF2]/25 bg-[#221634] text-[#BF5AF2]',
  effect: 'border-[#BF5AF2]/25 bg-[#221634] text-[#BF5AF2]',
  lucky: 'border-[#FF375F]/25 bg-[#3A1824] text-[#FF375F]',
  trap: 'border-[#BF5AF2]/25 bg-[#2A1838] text-[#BF5AF2]',
  normal: 'border-white/10 bg-white/[0.04] text-gray-400',
  task: 'border-white/10 bg-white/[0.04] text-gray-400',
  blank: 'border-white/5 bg-[#141416] text-gray-500'
};

function cellTone(cell: VisualCell): string {
  if (cell.isFinish) return typeTone.finish;
  if (cell.isStart) return typeTone.start;
  if (cell.type === 'end' || cell.type === 'endpoint') return typeTone.finish;
  return typeTone[cell.type] ?? typeTone.blank;
}

function cellIcon(cell: VisualCell) {
  if (cell.isFinish || cell.type === 'end' || cell.type === 'endpoint') {
    return <Trophy size={25} />;
  }
  if (cell.isStart || cell.type === 'start') return <Play size={21} fill="currentColor" />;

  switch (cell.type) {
    case 'lucky':
      return <Sparkles size={22} />;
    case 'trap':
      return <Bomb size={21} />;
    case 'truth':
      return <Sparkles size={20} />;
    case 'dare':
      return <Flame size={21} />;
    case 'kiss':
    case 'hug':
      return <Heart size={20} fill="currentColor" />;
    case 'reward':
      return <Gift size={20} />;
    case 'punishment':
      return <Skull size={20} />;
    case 'effect':
      return <Zap size={21} />;
    default:
      return <Star size={13} className="opacity-35" />;
  }
}

export function FlyingBoard({
  mode,
  rows,
  boardSize,
  classic,
  advanced,
  tokens,
  activeSeat,
  landingIndex
}: FlyingBoardProps) {
  const boardRef = useRef<HTMLDivElement>(null);
  const [boardSizePx, setBoardSizePx] = useState({ width: 0, height: 0 });
  const cells: VisualCell[] = [];

  let tokenCoords = new Map<number, { row: number; col: number }>();

  if (mode === 'classic' && classic) {
    const indexByCoord = new Map<string, number>();
    classic.pathCoords.forEach((coord, index) => {
      indexByCoord.set(`${coord.r},${coord.c}`, index);
    });

    for (let row = 0; row < 7; row += 1) {
      for (let col = 0; col < 7; col += 1) {
        const index = indexByCoord.get(`${row},${col}`);
        if (index === undefined) continue;
        cells.push({
          index,
          row,
          col,
          type: classic.boardMap[index] ?? 'blank',
          isStart: index === 0,
          isFinish: index === 48
        });
      }
    }

    tokenCoords = new Map();
    classic.pathCoords.forEach((coord, index) => {
      tokenCoords.set(index, { row: coord.r, col: coord.c });
    });
  } else if (advanced) {
    advanced.cells.forEach((cell, index) => {
      const finish = !!cell.finish || cell.type === 'end' || cell.type === 'endpoint';
      cells.push({
        index,
        row: Math.floor(index / 7),
        col: index % 7,
        type: cell.type,
        isStart: cell.type === 'start',
        isFinish: finish
      });
    });

    tokenCoords = new Map();
    for (let index = 0; index < boardSize; index += 1) {
      tokenCoords.set(index, { row: Math.floor(index / 7), col: index % 7 });
    }
  }

  useLayoutEffect(() => {
    const element = boardRef.current;
    if (!element) return;

    const measure = () => {
      const rect = element.getBoundingClientRect();
      setBoardSizePx({ width: rect.width, height: rect.height });
    };

    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const cellWidth =
    boardSizePx.width > 0 ? (boardSizePx.width - BOARD_GAP * 6) / 7 : 0;
  const cellHeight =
    boardSizePx.height > 0 ? (boardSizePx.height - BOARD_GAP * (rows - 1)) / rows : 0;

  return (
    <div
      ref={boardRef}
      className="relative w-full"
      data-testid="flying-board"
      data-mode={mode}
    >
      <div
        className="grid"
        style={{
          gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
          gap: BOARD_GAP
        }}
      >
        {cells.map(cell => (
          <div
            key={`${mode}-${cell.index}`}
            className={`relative aspect-square rounded-xl border flex items-center justify-center transition-all duration-300 ${cellTone(cell)} ${
              landingIndex === cell.index
                ? 'ring-2 ring-white/70 ring-offset-2 ring-offset-black shadow-[0_0_24px_rgba(255,255,255,0.18)]'
                : ''
            }`}
          >
            <span className="absolute left-1.5 top-1 text-[9px] leading-none text-white/30">
              {cell.index}
            </span>
            {cellIcon(cell)}
          </div>
        ))}
      </div>

      {boardSizePx.width > 0 && (
        <div className="pointer-events-none absolute inset-0">
          {tokens.map(token => {
            const coord = tokenCoords.get(token.position) ?? { row: 0, col: 0 };
            const sameTile = tokens.filter(item => item.position === token.position);
            const overlapIndex = sameTile.findIndex(item => item.seat === token.seat);
            const offset =
              sameTile.length > 1
                ? overlapIndex === 0
                  ? 'translate(-6px, -6px)'
                  : 'translate(6px, 6px)'
                : 'translate(0, 0)';
            const isActive = token.seat === activeSeat;
            const centerX = coord.col * (cellWidth + BOARD_GAP) + cellWidth / 2;
            const centerY = coord.row * (cellHeight + BOARD_GAP) + cellHeight / 2;

            return (
              <div
                key={token.seat}
                className="absolute flex h-8 w-8 items-center justify-center"
                style={{
                  left: centerX,
                  top: centerY,
                  transform: `translate(-50%, -50%) ${offset}`,
                  transition:
                    'left 160ms ease-out, top 160ms ease-out, transform 160ms ease-out'
                }}
                data-testid={`flying-token-${token.seat}`}
                data-position={token.position}
              >
                <div
                  className={`relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-white shadow-lg transition-transform duration-200 ${
                    isActive ? 'scale-110' : ''
                  }`}
                  style={{ backgroundColor: token.color }}
                >
                  {token.role === 'male' ? (
                    <User className="h-4 w-4 text-white" />
                  ) : (
                    <UserRound className="h-4 w-4 text-white" />
                  )}
                  {isActive && (
                    <span className="absolute inset-0 rounded-full ring-2 ring-white/60 animate-pulse" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
