import type { BoardCell, BoardEffect, BoardPack, BoardTask, TaskAudience } from '../../content/types';

export type Seat = 0 | 1;
export type Gender = 'male' | 'female';

export interface PlayerSeed {
  name: string;
  gender: Gender;
  color: string;
}

export interface AdvPlayer {
  seat: Seat;
  name: string;
  gender: Gender;
  color: string;
  position: number;
  skipNext: boolean;
}

export interface PendingTask {
  seat: Seat;
  executorSeat: Seat;
  cellIndex: number;
  cell: BoardCell;
  task: BoardTask;
  title: string;
  allowReroll: boolean;
  changed: boolean;
}

export interface LastRoll {
  seat: Seat;
  value: number;
  from: number;
  to: number;
}

export interface AdvGameState {
  board: BoardCell[];
  players: AdvPlayer[];
  turn: Seat;
  extraRoll: boolean;
  pendingTask: PendingTask | null;
  winner: Seat | null;
  sceneCards: string[];
  lastRoll: LastRoll | null;
  message: string | null;
}

export const TILE_LABELS: Record<string, string> = {
  start: '起点',
  end: '终点',
  normal: '甜蜜任务',
  task: '任务',
  effect: '效果',
  truth: '真心话',
  dare: '大冒险',
  kiss: '亲亲',
  hug: '抱抱',
  punishment: '惩罚',
  reward: '奖励',
  forward: '前进',
  backward: '后退',
  skip: '停一轮',
  again: '再掷一次',
  swap: '交换位置',
  endpoint: '终点区'
};

const otherSeat = (seat: Seat): Seat => (seat === 0 ? 1 : 0);

function suitsAudience(audience: TaskAudience | undefined, gender: Gender): boolean {
  return !audience || audience === 'both' || audience === gender;
}

function pickOne<T>(items: T[]): T | undefined {
  return items.length > 0 ? items[Math.floor(Math.random() * items.length)] : undefined;
}

function copyCell(cell: BoardCell): BoardCell {
  return {
    ...cell,
    ...(cell.effect ? { effect: { ...cell.effect } } : {})
  };
}

export function createAdvGame(
  pack: BoardPack,
  seeds: PlayerSeed[]
): AdvGameState {
  const board = pack.cells.map(copyCell);
  const players: AdvPlayer[] = seeds.slice(0, 2).map((seed, index) => ({
    seat: index as Seat,
    name: seed.name,
    gender: seed.gender,
    color: seed.color,
    position: 0,
    skipNext: false
  }));
  const sceneCards = (pack.sceneCardPools ?? [])
    .map(pool => pickOne(pool.cards))
    .filter((card): card is string => !!card);

  return {
    board,
    players,
    turn: 0,
    extraRoll: false,
    pendingTask: null,
    winner: null,
    sceneCards,
    lastRoll: null,
    message: '新的一局开始啦'
  };
}

function updatePlayer(
  state: AdvGameState,
  seat: Seat,
  patch: Partial<AdvPlayer>
): AdvGameState {
  return {
    ...state,
    players: state.players.map(player => (player.seat === seat ? { ...player, ...patch } : player))
  };
}

function executorFor(pack: BoardPack, players: AdvPlayer[], landerSeat: Seat): Seat {
  const receiver = pack.rules?.receiver ?? 'lander';
  if (receiver === 'male' || receiver === 'female') {
    const found = players.find(player => player.gender === receiver);
    if (found) return found.seat;
  }
  return landerSeat;
}

function normalTasks(pack: BoardPack, gender: Gender): BoardTask[] {
  const normal = (pack.pools.normal ?? []).filter(task => suitsAudience(task.audience, gender));
  const exclusive = pack.pools[gender] ?? [];
  const combined = [...normal, ...exclusive];
  return combined.length > 0 ? combined : (pack.pools.normal ?? []);
}

function taskForCell(
  pack: BoardPack,
  cell: BoardCell,
  gender: Gender,
  excludeText?: string
): BoardTask | null {
  if (cell.text) return { text: cell.text, audience: 'both' };

  let candidates: BoardTask[];
  if (cell.type === 'normal') {
    candidates = normalTasks(pack, gender);
  } else {
    const pool = pack.pools[cell.type] ?? [];
    const suited = pool.filter(task => suitsAudience(task.audience, gender));
    candidates = suited.length > 0 ? suited : pool;
  }

  if (excludeText) {
    const filtered = candidates.filter(task => task.text !== excludeText);
    if (filtered.length > 0) candidates = filtered;
  }
  const picked = pickOne(candidates);
  return picked ? { ...picked } : null;
}

function declareWinner(state: AdvGameState, seat: Seat): AdvGameState {
  return {
    ...state,
    winner: seat,
    pendingTask: null,
    extraRoll: false,
    message: `🎉 ${state.players[seat]?.name ?? '玩家'} 到达终点！`
  };
}

function passTurn(state: AdvGameState, prefix?: string): AdvGameState {
  const nextSeat = otherSeat(state.turn);
  const base = { ...state, extraRoll: false };
  const currentName = state.players[state.turn]?.name ?? '';
  const nextPlayer = state.players[nextSeat];

  if (!nextPlayer?.skipNext) {
    const message = `轮到 ${nextPlayer?.name ?? ''}${prefix ? ` · ${prefix}` : ''}`;
    return { ...base, turn: nextSeat, message };
  }

  const skipped = updatePlayer(base, nextSeat, { skipNext: false });
  return {
    ...skipped,
    turn: state.turn,
    message: `${nextPlayer.name} 停一轮，${currentName} 继续${prefix ? ` · ${prefix}` : ''}`
  };
}

function applyEffect(
  state: AdvGameState,
  effect: BoardEffect,
  seat: Seat
): { state: AdvGameState; keepTurn: boolean } {
  const player = state.players[seat];
  if (!player) return { state, keepTurn: false };
  const lastIndex = state.board.length - 1;

  if (effect.type === 'move') {
    const target = Math.max(0, Math.min(lastIndex, player.position + (effect.value ?? 0)));
    const moved = updatePlayer(state, seat, { position: target });
    const direction = (effect.value ?? 0) >= 0 ? '前进' : '后退';
    const message = `${player.name} ${direction} ${Math.abs(effect.value ?? 0)} 格`;
    if (target === lastIndex || state.board[target]?.finish) {
      return { state: declareWinner({ ...moved, message }, seat), keepTurn: false };
    }
    return { state: { ...moved, message }, keepTurn: false };
  }

  if (effect.type === 'backToStart') {
    return {
      state: updatePlayer({ ...state, message: `${player.name} 回到起点` }, seat, { position: 0 }),
      keepTurn: false
    };
  }

  if (effect.type === 'skip') {
    return {
      state: updatePlayer({ ...state, message: `${player.name} 下一轮暂停` }, seat, { skipNext: true }),
      keepTurn: false
    };
  }

  if (effect.type === 'swap') {
    const [first, second] = state.players;
    if (!first || !second) return { state, keepTurn: false };
    return {
      state: {
        ...state,
        message: `${player.name} 与对方交换了位置`,
        players: state.players.map(item => {
          if (item.seat === 0) return { ...item, position: second.position };
          if (item.seat === 1) return { ...item, position: first.position };
          return item;
        })
      },
      keepTurn: false
    };
  }

  return {
    state: { ...state, turn: seat, extraRoll: true, message: `${player.name} 获得再掷一次` },
    keepTurn: true
  };
}

export function rollDice(
  state: AdvGameState,
  pack: BoardPack,
  forcedValue?: number
): AdvGameState {
  if (state.pendingTask || state.winner !== null) return state;
  const player = state.players[state.turn];
  if (!player) return state;

  const value = forcedValue ?? 1 + Math.floor(Math.random() * 6);
  const lastIndex = state.board.length - 1;
  const from = player.position;
  const to = Math.min(from + value, lastIndex);
  let next = updatePlayer(state, state.turn, { position: to });
  next = {
    ...next,
    extraRoll: false,
    lastRoll: { seat: state.turn, value, from, to },
    message: `${player.name} 掷出 ${value} 点`
  };

  if (to === lastIndex || state.board[to]?.finish) return declareWinner(next, state.turn);

  const cell = state.board[to];
  if (!cell) return passTurn(next, next.message ?? undefined);

  if (cell.type === 'effect' && cell.effect) {
    const applied = applyEffect(next, cell.effect, state.turn);
    if (applied.state.winner !== null || applied.keepTurn) return applied.state;
    return passTurn(applied.state, applied.state.message ?? next.message ?? undefined);
  }

  const task = taskForCell(pack, cell, player.gender);
  if (task) {
    return {
      ...next,
      pendingTask: {
        seat: state.turn,
        executorSeat: executorFor(pack, state.players, state.turn),
        cellIndex: to,
        cell,
        task,
        title: TILE_LABELS[cell.type] ?? '任务',
        allowReroll: !cell.text && cell.type === 'normal' && pack.rules?.rerollOncePerCell !== false,
        changed: false
      }
    };
  }

  if (cell.effect) {
    const applied = applyEffect(next, cell.effect, state.turn);
    if (applied.state.winner !== null || applied.keepTurn) return applied.state;
    return passTurn(applied.state, applied.state.message ?? next.message ?? undefined);
  }

  return passTurn(next, next.message ?? undefined);
}

export function changeTask(state: AdvGameState, pack: BoardPack): AdvGameState {
  const pending = state.pendingTask;
  if (!pending || !pending.allowReroll || pending.changed) return state;
  const player = state.players[pending.seat];
  if (!player) return state;
  const nextTask = taskForCell(pack, pending.cell, player.gender, pending.task.text);
  if (!nextTask) return state;
  return {
    ...state,
    pendingTask: { ...pending, task: nextTask, changed: true },
    message: `${player.name} 换了一个任务`
  };
}

export function completeTask(state: AdvGameState): AdvGameState {
  const pending = state.pendingTask;
  if (!pending) return state;

  const cleared: AdvGameState = { ...state, pendingTask: null };
  const effect = pending.task.effect ?? pending.cell.effect;
  if (!effect) return passTurn(cleared);

  const applied = applyEffect(cleared, effect, pending.seat);
  if (applied.state.winner !== null || applied.keepTurn) return applied.state;
  return passTurn(applied.state, applied.state.message ?? undefined);
}
