import type { PathCoord, Player, TaskEventData, Theme, TileType } from '../../types';
import { calculateNewPosition, generateBoardMap, generateSpiralPath } from '../../utils/gameLogic';

export interface ClassicPendingTask extends TaskEventData {
  sourceName: string;
}

export interface ClassicLastRoll {
  seat: 0 | 1;
  value: number;
  from: number;
  to: number;
}

export interface ClassicGameState {
  players: Player[];
  turn: 0 | 1;
  boardMap: TileType[];
  pathCoords: PathCoord[];
  pendingTask: ClassicPendingTask | null;
  winner: number | null;
  lastRoll: ClassicLastRoll | null;
  message: string | null;
}

const otherSeat = (seat: 0 | 1): 0 | 1 => (seat === 0 ? 1 : 0);

function themeTask(theme: Theme | undefined): string {
  if (!theme || theme.tasks.length === 0) return '';
  return theme.tasks[Math.floor(Math.random() * theme.tasks.length)] || '';
}

/**
 * Mirrors calculateNewPosition() as an explicit path so the UI can move the
 * token one cell at a time, including the bounce back at the finish.
 */
export function classicMovePath(from: number, value: number): number[] {
  const path: number[] = [];
  let position = from;
  let direction = 1;

  for (let step = 0; step < value; step += 1) {
    position += direction;
    if (position >= 48) {
      position = 48;
      direction = -1;
    }
    path.push(position);
  }

  return path;
}

export function createClassicGame(players: Player[]): ClassicGameState {
  return {
    players: players.map(player => ({ ...player, step: 0 })),
    turn: Math.random() < 0.5 ? 0 : 1,
    boardMap: generateBoardMap(),
    pathCoords: generateSpiralPath(),
    pendingTask: null,
    winner: null,
    lastRoll: null,
    message: '选好主题，掷骰出发'
  };
}

export function rollClassic(
  state: ClassicGameState,
  value: number,
  themes: Theme[]
): ClassicGameState {
  if (state.pendingTask || state.winner !== null) return state;

  const active = state.players[state.turn];
  if (!active) return state;

  const opponent = state.players[otherSeat(state.turn)];
  const from = active.step;
  const to = calculateNewPosition(from, value);
  const players = state.players.map(player =>
    player.id === active.id ? { ...player, step: to } : player
  );
  const base: ClassicGameState = {
    ...state,
    players,
    lastRoll: { seat: state.turn, value, from, to }
  };

  if (to === 48) {
    return {
      ...base,
      winner: state.turn,
      message: `${active.name} 抵达终点了！`
    };
  }

  if (to !== 0 && opponent && to === opponent.step) {
    const theme = themes.find(item => item.id === active.themeId);
    return {
      ...base,
      pendingTask: {
        type: 'collision',
        initiatorPlayerId: active.id,
        executorPlayerId: opponent.id,
        title: '亲密追尾',
        subtitle: `任务来自「${theme?.name || ''}」`,
        icon: 'handshake',
        color: 'text-yellow-400',
        task: themeTask(theme),
        taskSourceId: active.themeId || '',
        sourceName: theme?.name || ''
      },
      message: `${active.name} 追尾了 ${opponent.name}`
    };
  }

  const tileType = state.boardMap[to];
  if (tileType === 'lucky' || tileType === 'trap') {
    const isTrap = tileType === 'trap';
    const sourcePlayer = isTrap ? opponent : active;
    const theme = themes.find(item => item.id === sourcePlayer?.themeId);
    const themeName = theme?.name || '';

    return {
      ...base,
      pendingTask: {
        type: isTrap ? 'trap' : 'lucky',
        initiatorPlayerId: active.id,
        executorPlayerId: isTrap ? active.id : opponent?.id ?? active.id,
        title: isTrap ? '意外陷阱' : '幸运时刻',
        subtitle: `任务来自「${themeName}」`,
        icon: isTrap ? 'lock' : 'favorite',
        color: isTrap ? 'text-[#BF5AF2]' : 'text-[#FF375F]',
        task: themeTask(theme),
        taskSourceId: sourcePlayer?.themeId || '',
        sourceName: themeName
      },
      message: isTrap ? `${active.name} 踩到了陷阱` : `${active.name} 踩到了幸运格`
    };
  }

  return {
    ...base,
    turn: otherSeat(state.turn),
    message: `轮到 ${state.players[otherSeat(state.turn)]?.name || '对方'}`
  };
}

export function resolveClassicTask(
  state: ClassicGameState,
  outcome: 'accept' | 'reject'
): ClassicGameState {
  const pending = state.pendingTask;
  if (!pending) return state;

  let players = state.players;
  if (outcome === 'reject') {
    const backSteps = Math.floor(Math.random() * 3) + 1;
    players = state.players.map(player => {
      if (player.id !== pending.executorPlayerId) return player;
      if (pending.type === 'collision') return { ...player, step: 0 };
      return { ...player, step: Math.max(0, player.step - backSteps) };
    });
  }

  return {
    ...state,
    players,
    pendingTask: null,
    turn: otherSeat(state.turn),
    message: outcome === 'accept' ? '任务完成，轮到对方' : '拒绝了任务，接受惩罚'
  };
}
