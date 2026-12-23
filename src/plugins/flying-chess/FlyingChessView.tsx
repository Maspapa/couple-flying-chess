import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, Clock, Download, RotateCcw, Sparkles, Upload } from 'lucide-react';
import { Dice } from '../../components/Dice';
import { useContent } from '../../content/context';
import { parseContentFile } from '../../content/import';
import type { BoardPack } from '../../content/types';
import type { Player, Theme } from '../../types';
import type { PluginProps } from '../types';
import {
  changeTask,
  completeTask,
  createAdvGame,
  rollDice as rollAdvancedDice,
  type AdvGameState,
  type PendingTask,
  type Seat
} from '../advanced-board/engine';
import {
  classicMovePath,
  createClassicGame,
  resolveClassicTask,
  rollClassic,
  type ClassicGameState
} from './classic-engine';
import { FlyingBoard, type BoardToken } from './FlyingBoard';
import { FlyingTaskSheet } from './FlyingTaskSheet';
import { FlyingWinOverlay } from './FlyingWinOverlay';

type ChessMode = 'classic' | 'advanced';
type ActionPhase = 'idle' | 'rolling' | 'moving' | 'task' | 'effect' | 'won';
type GameEntry =
  | { mode: 'classic'; game: ClassicGameState }
  | { mode: 'advanced'; game: AdvGameState; pack: BoardPack };
type Notice = { kind: 'ok' | 'error'; text: string };
type SeatPlayer = { name: string; color: string; role: 'male' | 'female' };

const sleep = (ms: number) => new Promise<void>(resolve => window.setTimeout(resolve, ms));
const DICE_SPIN_MS = 1000;
const DICE_SETTLE_MS = 1000;
const MOVE_STEP_MS = 300;
const EFFECT_STEP_MS = 260;

function themesReady(players: Player[], themes: Theme[]): boolean {
  return players.slice(0, 2).length === 2 && players.slice(0, 2).every(player => {
    if (!player.themeId) return false;
    const theme = themes.find(item => item.id === player.themeId);
    if (!theme) return false;
    if (theme.audience !== 'common' && theme.audience !== player.role) return false;
    return theme.tasks.length > 0;
  });
}

function playerSeeds(players: Player[]) {
  return players.slice(0, 2).map(player => ({
    name: player.name,
    gender: player.role,
    color: player.color
  }));
}

function getTurn(entry: GameEntry): Seat {
  return entry.game.turn;
}

function getWinner(entry: GameEntry): Seat | null {
  if (entry.mode === 'classic') {
    return entry.game.winner === null ? null : (entry.game.winner as Seat);
  }
  return entry.game.winner;
}

function hasPendingTask(entry: GameEntry): boolean {
  return !!entry.game.pendingTask;
}

function getPositions(entry: GameEntry): number[] {
  if (entry.mode === 'classic') {
    const sorted = [...entry.game.players].sort((a, b) => a.id - b.id);
    return [sorted[0]?.step ?? 0, sorted[1]?.step ?? 0];
  }
  const sorted = [...entry.game.players].sort((a, b) => a.seat - b.seat);
  return [sorted[0]?.position ?? 0, sorted[1]?.position ?? 0];
}

function playerForSeat(entry: GameEntry, seat: Seat): SeatPlayer {
  if (entry.mode === 'classic') {
    const found = entry.game.players.find(player => player.id === seat);
    return {
      name: found?.name ?? '',
      color: found?.color ?? (seat === 0 ? '#0A84FF' : '#FF375F'),
      role: found?.role ?? (seat === 0 ? 'male' : 'female')
    };
  }
  const found = entry.game.players.find(player => player.seat === seat);
  return {
    name: found?.name ?? '',
    color: found?.color ?? (seat === 0 ? '#0A84FF' : '#FF375F'),
    role: found?.gender ?? (seat === 0 ? 'male' : 'female')
  };
}

function formatClock(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
}

function taskEffectLabel(task: PendingTask): string {
  const effect = task.task.effect ?? task.cell.effect;
  if (!effect) return '';
  if (effect.type === 'move') {
    return effect.value && effect.value > 0
      ? `完成后前进 ${effect.value} 格`
      : `完成后后退 ${Math.abs(effect.value ?? 0)} 格`;
  }
  if (effect.type === 'backToStart') return '完成后回到起点';
  if (effect.type === 'skip') return '完成后下一轮暂停';
  if (effect.type === 'again') return '完成后可以再掷一次';
  if (effect.type === 'swap') return '完成后与对方交换位置';
  return '';
}

export function FlyingChessView({ players, themes, onSelectTheme, onBack, launch }: PluginProps) {
  const { packs, importPacks, removePack } = useContent();
  const boardPacks = packs.filter((pack): pack is BoardPack => pack.kind === 'board');
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
  const selectedPreset =
    boardPacks.find(pack => pack.id === selectedPresetId) ??
    boardPacks.find(pack => pack.id === 'board-xxx-default') ??
    boardPacks[0] ??
    null;
  const [timerInput, setTimerInput] = useState('60');
  const timerDuration = Math.max(5, Math.min(3600, Number(timerInput) || 60));
  const [notice, setNotice] = useState<Notice | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const themesReadyNow = themesReady(players, themes);
  const [mode, setMode] = useState<ChessMode>(() => launch?.variant ?? 'classic');
  const [game, setGame] = useState<GameEntry | null>(() => {
    if (!launch?.autoStart) return null;
    if (launch.variant === 'classic' && themesReadyNow) {
      return { mode: 'classic', game: createClassicGame(players) };
    }
    if (launch.variant === 'advanced' && selectedPreset) {
      return {
        mode: 'advanced',
        game: createAdvGame(selectedPreset, playerSeeds(players)),
        pack: selectedPreset
      };
    }
    return null;
  });
  const [phase, setPhase] = useState<ActionPhase>('idle');
  const [displayTurn, setDisplayTurn] = useState<Seat>(() => (game ? getTurn(game) : 0));
  const [displayPositions, setDisplayPositions] = useState<number[]>(() =>
    game ? getPositions(game) : [0, 0]
  );
  const [diceValue, setDiceValue] = useState<number | null>(null);
  const [diceRolling, setDiceRolling] = useState(false);
  const [diceKey, setDiceKey] = useState(0);
  const [landingIndex, setLandingIndex] = useState<number | null>(null);
  const [timerRemaining, setTimerRemaining] = useState(timerDuration);
  const [timerEndsAt, setTimerEndsAt] = useState<number | null>(null);
  const [sceneCardsOpen, setSceneCardsOpen] = useState(false);
  const runTokenRef = useRef(0);

  useEffect(() => {
    return () => {
      runTokenRef.current += 1;
    };
  }, []);

  useEffect(() => {
    if (timerEndsAt === null) return;

    function tick() {
      if (timerEndsAt === null) return;
      const remaining = Math.max(0, Math.ceil((timerEndsAt - Date.now()) / 1000));
      setTimerRemaining(remaining);
      if (remaining <= 0) setTimerEndsAt(null);
    }

    tick();
    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [timerEndsAt]);

  useEffect(() => {
    if (!game || getWinner(game) !== null) setTimerEndsAt(null);
  }, [game]);

  function clearDice() {
    setDiceValue(null);
    setDiceRolling(false);
    setDiceKey(value => value + 1);
  }

  function beginGame(entry: GameEntry) {
    runTokenRef.current += 1;
    setMode(entry.mode);
    setGame(entry);
    setPhase('idle');
    setDisplayTurn(getTurn(entry));
    setDisplayPositions(getPositions(entry));
    clearDice();
    setLandingIndex(null);
    setSceneCardsOpen(false);
    setTimerEndsAt(null);
    setTimerRemaining(timerDuration);
    setNotice(null);
  }

  function startClassic() {
    if (!themesReadyNow) return;
    beginGame({ mode: 'classic', game: createClassicGame(players) });
  }

  function startAdvanced() {
    if (!selectedPreset) return;
    beginGame({
      mode: 'advanced',
      game: createAdvGame(selectedPreset, playerSeeds(players)),
      pack: selectedPreset
    });
  }

  function restartGame() {
    if (!game) return;
    if (game.mode === 'classic') {
      beginGame({ mode: 'classic', game: createClassicGame(players) });
      return;
    }
    beginGame({
      mode: 'advanced',
      game: createAdvGame(game.pack, playerSeeds(players)),
      pack: game.pack
    });
  }

  function startTimer() {
    if (game?.mode !== 'advanced') return;
    const seconds = timerRemaining <= 0 ? timerDuration : timerRemaining;
    if (timerRemaining <= 0) setTimerRemaining(timerDuration);
    setTimerEndsAt(Date.now() + seconds * 1000);
  }

  function pauseTimer() {
    if (timerEndsAt === null) return;
    setTimerRemaining(Math.max(0, Math.ceil((timerEndsAt - Date.now()) / 1000)));
    setTimerEndsAt(null);
  }

  function resetTimer() {
    setTimerEndsAt(null);
    setTimerRemaining(timerDuration);
  }

  function leaveGameToSetup(confirmFirst = true) {
    if (!game) return;
    if (confirmFirst && !confirm('重新设置当前棋局？')) return;
    runTokenRef.current += 1;
    setMode(game.mode);
    setGame(null);
    setPhase('idle');
    setTimerEndsAt(null);
    setSceneCardsOpen(false);
    clearDice();
  }

  function exitGame() {
    if (game && !confirm('离开游戏？进度不会保存')) return;
    runTokenRef.current += 1;
    onBack();
  }

  async function animateSeatPath(seat: Seat, path: number[], runId: number) {
    for (const position of path) {
      if (runTokenRef.current !== runId) return;
      setDisplayPositions(previous =>
        previous.map((value, index) => (index === seat ? position : value))
      );
      setLandingIndex(position);
      await sleep(MOVE_STEP_MS);
    }
  }

  async function animatePositions(
    before: number[],
    after: number[],
    runId: number
  ) {
    if (before[0] === after[0] && before[1] === after[1]) return;

    const swapped =
      before[0] === after[1] &&
      before[1] === after[0] &&
      (before[0] !== after[0] || before[1] !== after[1]);

    if (swapped) {
      await sleep(350);
      if (runTokenRef.current !== runId) return;
      setDisplayPositions(after);
      return;
    }

    const deltas = [after[0] - before[0], after[1] - before[1]];
    const maxDelta = Math.max(Math.abs(deltas[0]), Math.abs(deltas[1]));

    if (maxDelta > 6) {
      await sleep(300);
      if (runTokenRef.current !== runId) return;
      setDisplayPositions(after);
      return;
    }

    const current = [...before];
    for (let step = 1; step <= maxDelta; step += 1) {
      if (runTokenRef.current !== runId) return;
      for (const seat of [0, 1] as const) {
        if (deltas[seat] === 0) continue;
        const moved = Math.min(step, Math.abs(deltas[seat]));
        current[seat] = before[seat] + Math.sign(deltas[seat]) * moved;
      }
      setDisplayPositions([...current]);
      if (step < maxDelta) await sleep(EFFECT_STEP_MS);
    }
    setDisplayPositions(after);
  }

  async function moveClassic(current: Extract<GameEntry, { mode: 'classic' }>, value: number, runId: number) {
    const state = current.game;
    const seat = state.turn;
    const active = state.players[seat];
    const path = classicMovePath(active?.step ?? 0, value);
    const next = rollClassic(state, value, themes);

    setGame({ mode: 'classic', game: next });
    setPhase('moving');
    await animateSeatPath(seat, path, runId);
    if (runTokenRef.current !== runId) return;

    const finalPositions = getPositions({ mode: 'classic', game: next });
    setDisplayPositions(finalPositions);
    setLandingIndex(path[path.length - 1] ?? active?.step ?? 0);

    if (next.winner !== null) {
      setPhase('won');
      return;
    }
    if (next.pendingTask) {
      setPhase('task');
      return;
    }

    setDisplayTurn(next.turn);
    setPhase('idle');
    clearDice();
  }

  async function moveAdvanced(current: Extract<GameEntry, { mode: 'advanced' }>, value: number, runId: number) {
    const state = current.game;
    const seat = state.turn;
    const next = rollAdvancedDice(state, current.pack, value);
    const beforePositions = getPositions(current);
    const lastRoll = next.lastRoll;
    const from = lastRoll?.from ?? state.players[seat]?.position ?? 0;
    const to = lastRoll?.to ?? Math.min(from + value, next.board.length - 1);
    const path: number[] = [];
    for (let position = from + 1; position <= to; position += 1) path.push(position);

    setGame({ mode: 'advanced', game: next, pack: current.pack });
    setPhase('moving');
    await animateSeatPath(seat, path, runId);
    if (runTokenRef.current !== runId) return;

    const rawPositions = [...beforePositions];
    rawPositions[seat] = to;
    setDisplayPositions(rawPositions);
    setLandingIndex(to);

    if (next.pendingTask) {
      setPhase('task');
      return;
    }

    const afterPositions = getPositions({ mode: 'advanced', game: next, pack: current.pack });
    if (rawPositions.some((position, index) => position !== afterPositions[index])) {
      setPhase('effect');
      await animatePositions(rawPositions, afterPositions, runId);
      if (runTokenRef.current !== runId) return;
    }

    setDisplayPositions(afterPositions);
    setDisplayTurn(next.turn);
    setPhase(next.winner !== null ? 'won' : 'idle');
    if (next.winner === null) clearDice();
  }

  async function handleRoll() {
    if (!game || phase !== 'idle' || hasPendingTask(game) || getWinner(game) !== null) return;

    const rollGame = game;
    const runId = ++runTokenRef.current;
    const value = 1 + Math.floor(Math.random() * 6);

    setDiceValue(value);
    setDiceRolling(true);
    setPhase('rolling');
    setLandingIndex(null);

    await sleep(DICE_SPIN_MS);
    if (runTokenRef.current !== runId) return;
    setDiceRolling(false);
    await sleep(DICE_SETTLE_MS);
    if (runTokenRef.current !== runId) return;

    if (rollGame.mode === 'classic') {
      await moveClassic(rollGame, value, runId);
    } else {
      await moveAdvanced(rollGame, value, runId);
    }
  }

  async function handleClassicTask(outcome: 'accept' | 'reject') {
    if (!game || game.mode !== 'classic' || phase !== 'task') return;

    const runId = ++runTokenRef.current;
    const before = [...displayPositions];
    const next = resolveClassicTask(game.game, outcome);
    setGame({ mode: 'classic', game: next });
    setPhase('effect');

    const after = getPositions({ mode: 'classic', game: next });
    await animatePositions(before, after, runId);
    if (runTokenRef.current !== runId) return;

    setDisplayPositions(after);
    setDisplayTurn(next.turn);
    setPhase(next.winner !== null ? 'won' : 'idle');
    if (next.winner === null) clearDice();
  }

  async function handleAdvancedComplete() {
    if (!game || game.mode !== 'advanced' || phase !== 'task') return;

    const runId = ++runTokenRef.current;
    const before = [...displayPositions];
    const next = completeTask(game.game);
    setGame({ mode: 'advanced', game: next, pack: game.pack });
    setPhase('effect');

    const after = getPositions({ mode: 'advanced', game: next, pack: game.pack });
    await animatePositions(before, after, runId);
    if (runTokenRef.current !== runId) return;

    setDisplayPositions(after);
    setDisplayTurn(next.turn);
    setPhase(next.winner !== null ? 'won' : 'idle');
    if (next.winner === null) clearDice();
  }

  function handleAdvancedReroll() {
    if (!game || game.mode !== 'advanced' || phase !== 'task') return;
    const next = changeTask(game.game, game.pack);
    setGame({ mode: 'advanced', game: next, pack: game.pack });
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setNotice(null);
    try {
      const drafts = await parseContentFile(file);
      const result = importPacks(drafts);
      const imported = result.items.find(item => item.kind === 'board');
      if (!imported) {
        setNotice({ kind: 'ok', text: '内容包已导入，但里面没有棋盘配置' });
        return;
      }
      setSelectedPresetId(imported.id);
      setNotice({ kind: 'ok', text: `已导入棋盘：${imported.name}` });
    } catch (error) {
      setNotice({ kind: 'error', text: error instanceof Error ? error.message : '导入失败' });
    }
  }

  function exportBoard() {
    if (!selectedPreset) return;
    const payload = {
      format: 'couple-ludo-content',
      version: 2,
      packs: [
        {
          kind: 'board',
          name: selectedPreset.name,
          description: selectedPreset.description,
          boardSize: selectedPreset.boardSize,
          cells: selectedPreset.cells,
          pools: selectedPreset.pools,
          ...(selectedPreset.sceneCardPools ? { sceneCardPools: selectedPreset.sceneCardPools } : {}),
          rules: selectedPreset.rules
        }
      ]
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedPreset.name.replace(/[\\/:*?"<>|]/g, '_')}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleDelete(preset: BoardPack) {
    if (!confirm('删除这个自定义棋盘？')) return;
    if (!removePack(preset.id)) return;
    if (selectedPresetId === preset.id) setSelectedPresetId(null);
    setNotice({ kind: 'ok', text: '已删除自定义棋盘' });
  }

  const backLabel = launch?.returnTo === 'home' ? '返回首页' : '返回扩展';

  if (!game) {
    return (
      <div className="flex-1 min-h-0 flex flex-col overflow-y-auto no-scrollbar pb-24" data-testid="flying-setup">
        <button
          type="button"
          onClick={onBack}
          className="self-start mb-4 inline-flex items-center gap-1 text-sm text-gray-400 ios-btn"
        >
          <ArrowLeft size={16} />
          {backLabel}
        </button>

        <h2 className="text-xl font-bold text-white">选择飞行棋规则</h2>
        <p className="mt-2 text-sm leading-relaxed text-gray-400">
          两套规则共用一套棋盘和动画：掷骰后逐格前进，落点后才揭晓任务。
        </p>

        <div className="mt-5 mb-5 grid grid-cols-2 gap-1 rounded-full border border-white/5 bg-white/5 p-1">
          <button
            type="button"
            onClick={() => setMode('classic')}
            className={`h-11 rounded-full text-sm font-semibold ios-btn ${
              mode === 'classic' ? 'bg-white text-black shadow-lg' : 'text-gray-300'
            }`}
          >
            经典
          </button>
          <button
            type="button"
            onClick={() => setMode('advanced')}
            className={`h-11 rounded-full text-sm font-semibold ios-btn ${
              mode === 'advanced' ? 'bg-white text-black shadow-lg' : 'text-gray-300'
            }`}
          >
            进阶
          </button>
        </div>

        {mode === 'classic' ? (
          <>
            <div className="mb-4 flex flex-wrap gap-2">
              {['49 格', '主题任务', '幸运 / 陷阱', '逐格前进'].map(item => (
                <span key={item} className="rounded-full bg-white/5 px-2.5 py-1 text-[11px] text-gray-400">
                  {item}
                </span>
              ))}
            </div>

            <h3 className="mb-2 text-sm font-semibold text-white">双方主题包</h3>
            <p className="mb-3 text-xs leading-relaxed text-gray-500">
              点击主题卡为对应玩家选择任务包；两人都选好后开始。主题库在「题库」里管理。
            </p>
            <div className="space-y-3">
              {players.slice(0, 2).map(player => {
                const theme = themes.find(item => item.id === player.themeId);
                return (
                  <button
                    key={player.id}
                    type="button"
                    onClick={() => onSelectTheme(player.id)}
                    data-testid={`flying-theme-${player.id}`}
                    className="ios-card flex w-full items-center justify-between gap-3 border border-white/5 p-4 text-left ios-btn"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="grid h-11 w-11 place-items-center rounded-full text-sm font-bold text-white shadow-lg"
                        style={{ backgroundColor: player.color }}
                      >
                        {player.role === 'male' ? '男' : '女'}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-white">{player.name}</div>
                        <div className="mt-0.5 text-xs text-gray-500">
                          {theme ? `${theme.tasks.length} 条任务` : '尚未选择主题'}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-white">
                        {theme?.name || '未选择主题'}
                      </div>
                      <div className="mt-0.5 text-[11px] text-gray-500">点击选择</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {!themesReadyNow && (
              <p className="mt-3 text-xs text-[#FF9F0A]">请先为双方选择任务主题。</p>
            )}

            <button
              type="button"
              disabled={!themesReadyNow}
              onClick={startClassic}
              className="mt-6 h-14 w-full rounded-full bg-white text-lg font-semibold text-black shadow-lg ios-btn disabled:opacity-40"
            >
              开始经典飞行棋
            </button>
          </>
        ) : (
          <>
            <p className="mb-4 text-sm leading-relaxed text-gray-400">
              可变大棋盘、效果格、场景卡、计时器和按性别抽任务；可导入自定义棋盘扩展包。
            </p>

            <div className="mb-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className="flex h-9 items-center gap-1.5 rounded-full bg-white/10 px-4 text-xs font-semibold text-gray-200 ios-btn"
              >
                <Upload size={14} />
                导入棋盘
              </button>
              <button
                type="button"
                disabled={!selectedPreset}
                onClick={exportBoard}
                className="flex h-9 items-center gap-1.5 rounded-full bg-white/10 px-4 text-xs font-semibold text-gray-200 ios-btn disabled:opacity-40"
              >
                <Download size={14} />
                导出当前
              </button>
              <span className="text-[11px] text-gray-600">支持 v2 内容包 JSON</span>
              <input
                ref={fileInput}
                type="file"
                accept=".json"
                className="hidden"
                data-testid="board-import"
                onChange={handleImport}
              />
            </div>

            {notice && (
              <p className={`mb-3 text-xs ${notice.kind === 'error' ? 'text-red-400' : 'text-green-400'}`}>
                {notice.text}
              </p>
            )}
            {boardPacks.length === 0 && (
              <p className="mb-3 text-sm text-gray-400">还没有可用的棋盘配置，请导入一个。</p>
            )}

            <h3 className="mb-2 text-sm font-semibold text-white">选择棋盘</h3>
            <div className="mb-5 space-y-3">
              {boardPacks.map(item => {
                const selected = item.id === selectedPreset?.id;
                return (
                  <div key={item.id} className="flex items-start gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedPresetId(item.id)}
                      className={`ios-card flex-1 border p-4 text-left ios-btn ${
                        selected ? 'border-white/30 bg-white/10' : 'border-white/5'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-semibold text-white">{item.name}</div>
                        <span className="text-[10px] text-gray-500">{item.boardSize} 格</span>
                      </div>
                      <div className="mt-1 text-xs text-gray-500">{item.description}</div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {item.sceneCardPools && item.sceneCardPools.length > 0 && (
                          <span className="rounded bg-white/5 px-2 py-0.5 text-[10px] text-gray-500">
                            {item.sceneCardPools.length} 个场景卡池
                          </span>
                        )}
                        {item.rules?.receiver && item.rules.receiver !== 'lander' && (
                          <span className="rounded bg-white/5 px-2 py-0.5 text-[10px] text-gray-500">
                            {item.rules.receiver === 'female' ? '固定女方接受' : '固定男方接受'}
                          </span>
                        )}
                      </div>
                    </button>
                    {!item.builtIn && (
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="h-8 shrink-0 rounded-full bg-white/10 px-3 text-[11px] text-gray-300 ios-btn"
                      >
                        删除
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <h3 className="mb-2 text-sm font-semibold text-white">计时器时长</h3>
            <div className="ios-card border border-white/5 p-4">
              <div className="mb-3 flex flex-wrap gap-2">
                {[30, 60, 120, 600].map(seconds => (
                  <button
                    key={seconds}
                    type="button"
                    onClick={() => setTimerInput(String(seconds))}
                    className={`h-9 rounded-full px-3 text-xs font-semibold ios-btn ${
                      timerInput === String(seconds)
                        ? 'bg-white text-black'
                        : 'bg-white/10 text-gray-300'
                    }`}
                  >
                    {seconds < 60 ? `${seconds} 秒` : `${seconds / 60} 分钟`}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-3 text-xs text-gray-400">
                自定义秒数
                <input
                  type="number"
                  min={5}
                  max={3600}
                  value={timerInput}
                  onChange={event => setTimerInput(event.target.value)}
                  className="h-9 w-24 rounded-xl bg-white/10 px-3 text-white outline-none"
                />
              </label>
            </div>

            <button
              type="button"
              disabled={!selectedPreset}
              onClick={startAdvanced}
              className="mt-6 h-14 w-full rounded-full bg-white text-lg font-semibold text-black shadow-lg ios-btn disabled:opacity-40"
            >
              开始进阶飞行棋
            </button>
          </>
        )}
      </div>
    );
  }

  const winnerSeat = getWinner(game);
  const activePlayer = playerForSeat(game, displayTurn);
  const canRoll = phase === 'idle' && !hasPendingTask(game) && winnerSeat === null;
  const tokens: BoardToken[] = ([0, 1] as const).map(seat => {
    const player = playerForSeat(game, seat);
    return {
      seat,
      name: player.name,
      color: player.color,
      role: player.role,
      position: displayPositions[seat] ?? 0
    };
  });

  let statusText = game.game.message ?? (game.mode === 'classic' ? '轮到你了' : '掷骰子前进');
  if (canRoll) statusText = `${statusText} · 点击骰子`;
  if (phase === 'rolling') statusText = '骰子转动中…';
  else if (phase === 'moving') statusText = `${activePlayer.name} 前进中…`;
  else if (phase === 'effect') statusText = '正在结算格子效果…';
  else if (phase === 'won') statusText = '本局结束';

  const classicPending = game.mode === 'classic' ? game.game.pendingTask : null;
  const advancedPending = game.mode === 'advanced' ? game.game.pendingTask : null;
  const taskExecutor = classicPending
    ? playerForSeat(game, classicPending.executorPlayerId as Seat)
    : advancedPending
      ? playerForSeat(game, advancedPending.executorSeat)
      : null;

  return createPortal(
    <div className="fixed inset-0 z-[150] flex justify-center bg-black text-white" data-testid="flying-game" data-phase={phase}>
      <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-black to-gray-900" />
      <div className="pointer-events-none absolute -top-32 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-[#0A84FF]/20 blur-[90px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-64 w-64 rounded-full bg-[#FF375F]/10 blur-[90px]" />

      <div className="relative z-10 flex h-full w-full max-w-[430px] flex-col">
        <header className="flex items-center gap-2 px-4 pb-1 pt-8">
          <button
            type="button"
            onClick={exitGame}
            data-testid="flying-exit"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/5 bg-white/10 ios-btn"
            aria-label="离开游戏"
          >
            <ArrowLeft size={19} />
          </button>
          <div className="flex-1 text-center">
            <div className="text-[10px] font-semibold uppercase tracking-[0.3em] text-gray-500">
              Flying Chess
            </div>
            <div className="mt-0.5 flex items-center justify-center gap-2">
              <h2 className="text-xl font-bold text-white">
                {game.mode === 'classic' ? '经典飞行棋' : '进阶飞行棋'}
              </h2>
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-gray-300">
                {game.mode === 'classic' ? '经典' : '进阶'}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => leaveGameToSetup(true)}
            data-testid="flying-reset"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/5 bg-white/10 ios-btn"
            aria-label="重新设置"
          >
            <RotateCcw size={18} />
          </button>
        </header>

        <div className="mb-2 flex items-center gap-2 px-4">
          {([0, 1] as const).map(seat => {
            const player = playerForSeat(game, seat);
            const active = seat === displayTurn;
            return (
              <div
                key={seat}
                className={`flex flex-1 items-center gap-2 rounded-2xl border px-3 py-2 transition-colors duration-300 ${
                  active ? 'border-white/25 bg-white/10' : 'border-white/5 bg-white/[0.03] opacity-70'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: player.color }}
                />
                <span className="truncate text-sm font-semibold text-white">{player.name}</span>
                {active && (
                  <span className="ml-auto text-[10px] font-semibold text-gray-300">当前</span>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex min-h-0 flex-1 items-center justify-center px-1 py-1">
          <div className="w-full max-w-[416px]">
            <FlyingBoard
              mode={game.mode}
              rows={game.mode === 'classic' ? 7 : Math.ceil(game.game.board.length / 7)}
              boardSize={game.mode === 'classic' ? 49 : game.game.board.length}
              classic={
                game.mode === 'classic'
                  ? { boardMap: game.game.boardMap, pathCoords: game.game.pathCoords }
                  : undefined
              }
              advanced={game.mode === 'advanced' ? { cells: game.game.board } : undefined}
              tokens={tokens}
              activeSeat={displayTurn}
              landingIndex={landingIndex}
            />
          </div>
        </div>

        <div className="mx-4 mb-4 shrink-0 rounded-[28px] border border-white/10 ios-glass px-5 pb-5 pt-4 shadow-2xl">
          {game.mode === 'advanced' && (
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-full bg-black/25 px-2.5 py-1 text-xs">
                <Clock size={13} className="text-gray-400" />
                <span className={timerRemaining === 0 ? 'font-semibold text-[#FF453A]' : 'font-semibold text-white'}>
                  {timerRemaining === 0 ? '时间到' : formatClock(timerRemaining)}
                </span>
                <button
                  type="button"
                  onClick={timerEndsAt === null ? startTimer : pauseTimer}
                  className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-gray-200 ios-btn"
                >
                  {timerEndsAt === null ? '开始' : '暂停'}
                </button>
                <button
                  type="button"
                  onClick={resetTimer}
                  className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-gray-200 ios-btn"
                >
                  重置
                </button>
              </div>
              {game.game.sceneCards.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSceneCardsOpen(true)}
                  className="flex items-center gap-1 rounded-full bg-black/25 px-2.5 py-1 text-xs text-gray-300 ios-btn"
                >
                  <Sparkles size={13} />
                  场景卡 {game.game.sceneCards.length}
                </button>
              )}
            </div>
          )}

          <div
            className="mb-3 text-center text-sm font-medium"
            style={{ color: activePlayer.color }}
          >
            {activePlayer.name} 回合
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              data-testid="flying-dice-button"
              disabled={!canRoll}
              onClick={() => {
                void handleRoll();
              }}
              aria-label="掷骰子"
              className={`rounded-[28px] border border-white/10 bg-white/[0.03] p-3 shadow-2xl transition-transform ${
                canRoll ? 'cursor-pointer active:scale-95' : 'cursor-default opacity-60'
              }`}
            >
              <Dice key={diceKey} isRolling={diceRolling} result={diceValue} />
            </button>
          </div>

          <p className="mt-1 min-h-[18px] text-center text-xs text-gray-400" aria-live="polite">
            {statusText}
          </p>
        </div>
      </div>

      {phase === 'task' && classicPending && taskExecutor && (
        <FlyingTaskSheet
          mode="classic"
          title={classicPending.title}
          subtitle={classicPending.subtitle}
          task={classicPending.task}
          executorName={taskExecutor.name}
          accentClassName={classicPending.color}
          iconName={classicPending.icon}
          rejectLabel={classicPending.type === 'collision' ? '拒绝（回到起点）' : '拒绝（倒退 1~3 格）'}
          onReject={() => {
            void handleClassicTask('reject');
          }}
          onAccept={() => {
            void handleClassicTask('accept');
          }}
        />
      )}

      {phase === 'task' && advancedPending && taskExecutor && (
        <FlyingTaskSheet
          mode="advanced"
          title={advancedPending.title}
          subtitle={`任务来自「${game.mode === 'advanced' ? game.pack.name : ''}」`}
          task={advancedPending.task.text}
          executorName={taskExecutor.name}
          accentClassName="text-[#FF8FB1]"
          effectText={taskEffectLabel(advancedPending)}
          allowReroll={advancedPending.allowReroll}
          changed={advancedPending.changed}
          onReroll={handleAdvancedReroll}
          onAccept={() => {
            void handleAdvancedComplete();
          }}
        />
      )}

      {sceneCardsOpen && game.mode === 'advanced' && game.game.sceneCards.length > 0 && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center px-6" data-testid="flying-scene-cards">
          <button
            type="button"
            aria-label="关闭场景卡"
            className="absolute inset-0 bg-black/75 backdrop-blur-md"
            onClick={() => setSceneCardsOpen(false)}
          />
          <div className="relative w-full max-w-sm rounded-[28px] border border-white/10 bg-[#1C1C1E] p-6 shadow-2xl">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Sparkles size={16} />
              本局场景卡
            </div>
            <div className="mt-4 space-y-3">
              {game.game.sceneCards.map((card, index) => (
                <p key={`${card}-${index}`} className="rounded-2xl border border-white/5 bg-white/5 p-3 text-sm leading-relaxed text-gray-300">
                  {card}
                </p>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setSceneCardsOpen(false)}
              className="mt-5 h-12 w-full rounded-full bg-white text-sm font-semibold text-black ios-btn"
            >
              知道了
            </button>
          </div>
        </div>
      )}

      {phase === 'won' && winnerSeat !== null && (
        <FlyingWinOverlay
          winnerName={playerForSeat(game, winnerSeat).name}
          finishReward={game.mode === 'advanced' ? game.pack.rules?.finishReward : undefined}
          onRestart={restartGame}
          onSetup={() => leaveGameToSetup(false)}
        />
      )}
    </div>,
    document.body
  );
}
