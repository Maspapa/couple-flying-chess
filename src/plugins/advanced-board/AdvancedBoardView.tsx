import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { ArrowLeft, Clock, Dices, Download, RotateCcw, Sparkles, Upload } from 'lucide-react';
import { useContent } from '../../content/context';
import { parseContentFile } from '../../content/import';
import type { BoardCell, BoardPack } from '../../content/types';
import type { PluginProps } from '../types';
import {
  changeTask,
  completeTask,
  createAdvGame,
  rollDice,
  TILE_LABELS,
  type AdvGameState,
  type PendingTask
} from './engine';

function cellTone(cell: BoardCell): string {
  if (cell.finish || cell.type === 'end') {
    return 'bg-[#2F2A12] text-[#FFD60A] border-[#FFD60A]/30';
  }
  if (cell.type === 'start') return 'bg-white/10 text-gray-300 border-white/10';
  if (cell.effect) return 'bg-[#221634] text-[#BF5AF2] border-[#BF5AF2]/30';
  switch (cell.type) {
    case 'truth':
      return 'bg-[#102B3A] text-[#64D2FF] border-[#64D2FF]/30';
    case 'dare':
    case 'punishment':
      return 'bg-[#35230A] text-[#FF9F0A] border-[#FF9F0A]/30';
    case 'kiss':
    case 'hug':
    case 'reward':
      return 'bg-[#301B2B] text-[#FF8FB1] border-[#FF8FB1]/30';
    case 'normal':
    case 'task':
    case 'endpoint':
      return 'bg-[#1C1C1E] text-gray-300 border-white/10';
    default:
      return 'bg-[#181838] text-[#A5A7FF] border-[#A5A7FF]/30';
  }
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
    return effect.value && effect.value > 0 ? `完成后前进 ${effect.value} 格` : `完成后后退 ${Math.abs(effect.value ?? 0)} 格`;
  }
  if (effect.type === 'backToStart') return '完成后回到起点';
  if (effect.type === 'skip') return '完成后下一轮暂停';
  if (effect.type === 'again') return '完成后可以再掷一次';
  if (effect.type === 'swap') return '完成后与对方交换位置';
  return '';
}

export function AdvancedBoardView({ players, onBack }: PluginProps) {
  const { packs, importPacks, removePack } = useContent();
  const boardPacks = packs.filter((pack): pack is BoardPack => pack.kind === 'board');
  const [phase, setPhase] = useState<'setup' | 'playing'>('setup');
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
  const [game, setGame] = useState<AdvGameState | null>(null);
  const [timerInput, setTimerInput] = useState('60');
  const [timerRemaining, setTimerRemaining] = useState(60);
  const [timerEndsAt, setTimerEndsAt] = useState<number | null>(null);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const selectedPreset =
    boardPacks.find(pack => pack.id === selectedPresetId) ??
    boardPacks.find(pack => pack.id === 'board-xxx-default') ??
    boardPacks[0] ??
    null;
  const timerDuration = Math.max(5, Math.min(3600, Number(timerInput) || 60));
  const activePlayer = game?.players[game.turn] ?? null;
  const timerRunning = timerEndsAt !== null;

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
    if (game?.winner !== null && game?.winner !== undefined) setTimerEndsAt(null);
  }, [game?.winner]);

  function startGame(preset: BoardPack) {
    const seeds = players.slice(0, 2).map(player => ({
      name: player.name,
      gender: player.role,
      color: player.color
    }));
    setGame(createAdvGame(preset, seeds));
    setTimerRemaining(timerDuration);
    setTimerEndsAt(null);
    setPhase('playing');
  }

  function backToSetup() {
    setTimerEndsAt(null);
    setGame(null);
    setPhase('setup');
  }

  function roll() {
    if (!game || !selectedPreset) return;
    setGame(rollDice(game, selectedPreset));
  }

  function complete() {
    if (!game) return;
    setGame(completeTask(game));
  }

  function reroll() {
    if (!game || !selectedPreset) return;
    setGame(changeTask(game, selectedPreset));
  }

  function startTimer() {
    if (timerRemaining <= 0) setTimerRemaining(timerDuration);
    const seconds = timerRemaining <= 0 ? timerDuration : timerRemaining;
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

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-y-auto no-scrollbar pb-24">
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 text-sm text-gray-400 ios-btn"
        >
          <ArrowLeft size={16} />
          返回扩展
        </button>
        {phase === 'playing' && selectedPreset && game && (
          <button
            type="button"
            onClick={() => startGame(selectedPreset)}
            className="h-8 px-3 rounded-full bg-white/10 text-xs font-semibold text-gray-200 ios-btn"
          >
            重新开始
          </button>
        )}
      </div>

      {phase === 'setup' && (
        <>
          <p className="text-sm text-gray-400 mb-3">
            规则增强版飞行棋：支持可变棋盘、按性别抽任务、效果格、场景卡和计时器。经典飞行棋仍在「游戏」里。
          </p>
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="h-9 px-4 rounded-full bg-white/10 text-gray-200 text-xs font-semibold ios-btn flex items-center gap-1.5"
            >
              <Upload size={14} />
              导入棋盘
            </button>
            <button
              type="button"
              disabled={!selectedPreset}
              onClick={exportBoard}
              className="h-9 px-4 rounded-full bg-white/10 text-gray-200 text-xs font-semibold ios-btn flex items-center gap-1.5 disabled:opacity-40"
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
            <p className={`text-xs mb-3 ${notice.kind === 'error' ? 'text-red-400' : 'text-green-400'}`}>
              {notice.text}
            </p>
          )}
          {boardPacks.length === 0 && (
            <p className="text-sm text-gray-400">还没有可用的棋盘配置，请导入一个。</p>
          )}

          <h3 className="text-sm font-semibold text-white mb-2">选择棋盘</h3>
          <div className="space-y-3 mb-5">
            {boardPacks.map(item => {
              const selected = item.id === selectedPreset?.id;
              return (
                <div key={item.id} className="flex items-start gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPresetId(item.id)}
                    className={`ios-card flex-1 p-4 border ios-btn text-left ${
                      selected ? 'border-white/30 bg-white/10' : 'border-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-white font-semibold">{item.name}</div>
                      <span className="text-[10px] text-gray-500">{item.boardSize} 格</span>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">{item.description}</div>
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
                      className="shrink-0 h-8 px-3 rounded-full bg-white/10 text-[11px] text-gray-300 ios-btn"
                    >
                      删除
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <h3 className="text-sm font-semibold text-white mb-2">计时器时长</h3>
          <div className="ios-card p-4 border border-white/5">
            <div className="flex flex-wrap gap-2 mb-3">
              {[30, 60, 120, 600].map(seconds => (
                <button
                  key={seconds}
                  type="button"
                  onClick={() => setTimerInput(String(seconds))}
                  className={`h-9 px-3 rounded-full text-xs font-semibold ios-btn ${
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
            onClick={() => selectedPreset && startGame(selectedPreset)}
            className="w-full h-14 bg-white rounded-full text-black font-semibold text-lg shadow-lg ios-btn mt-6 disabled:opacity-40"
          >
            开始进阶飞行棋
          </button>
        </>
      )}

      {phase === 'playing' && game && selectedPreset && activePlayer && (
        <>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-gray-500">{selectedPreset.name}</span>
            <span className="text-xs text-gray-500">
              男方 {game.players[0]?.position ?? 0} / 共 {game.board.length - 1} 格 · 女方{' '}
              {game.players[1]?.position ?? 0}
            </span>
          </div>

          <div className="flex items-center gap-3 mb-4">
            <div
              className="w-11 h-11 rounded-full grid place-items-center text-white font-bold shadow-lg"
              style={{ backgroundColor: activePlayer.color }}
            >
              {activePlayer.gender === 'male' ? '男' : '女'}
            </div>
            <div className="min-w-0">
              <div className="text-white font-semibold">{activePlayer.name} 的回合</div>
              <div className="text-xs text-gray-500 mt-0.5">
                {game.message ?? '掷骰子前进'}
              </div>
            </div>
          </div>

          <div className="ios-card p-3 border border-white/5 flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Clock size={16} className="text-gray-400" />
              <span className={`text-sm font-semibold ${timerRemaining === 0 ? 'text-[#FF453A]' : 'text-white'}`}>
                {timerRemaining === 0 ? '时间到' : formatClock(timerRemaining)}
              </span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={timerRunning ? pauseTimer : startTimer}
                className="h-8 px-3 rounded-full bg-white/10 text-xs font-semibold text-gray-200 ios-btn"
              >
                {timerRunning ? '暂停' : '开始'}
              </button>
              <button
                type="button"
                onClick={resetTimer}
                className="h-8 px-3 rounded-full bg-white/10 text-xs font-semibold text-gray-200 ios-btn"
              >
                重置
              </button>
            </div>
          </div>

          {game.sceneCards.length > 0 && (
            <div className="ios-card p-3 border border-white/5 mb-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-white mb-2">
                <Sparkles size={14} />
                本局场景卡
              </div>
              <div className="space-y-1.5">
                {game.sceneCards.map((card, index) => (
                  <div key={`${index}-${card}`} className="text-xs text-gray-400 leading-relaxed">
                    {card}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="ios-card p-2 border border-white/5">
            <div className="grid grid-cols-7 gap-1.5">
              {game.board.map((cell, index) => {
                const label = cell.text || TILE_LABELS[cell.type] || cell.type;
                const tokens = game.players.filter(player => player.position === index);
                return (
                  <div
                    key={index}
                    title={label}
                    className={`relative aspect-square rounded-lg border p-1 flex items-center justify-center overflow-hidden ${cellTone(cell)}`}
                  >
                    <span className="absolute left-1 top-0.5 text-[6px] text-gray-400/70">{index}</span>
                    <span className="text-[7px] leading-[1.1] text-center line-clamp-2 break-all">
                      {label}
                    </span>
                    {tokens.length > 0 && (
                      <span className="absolute bottom-0.5 left-0 right-0 flex justify-center gap-0.5">
                        {tokens.map(token => (
                          <span
                            key={token.seat}
                            className="w-1.5 h-1.5 rounded-full border border-white"
                            style={{ backgroundColor: token.color }}
                          />
                        ))}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex-1" />
          <div className="space-y-3 mt-4">
            <button
              type="button"
              disabled={!!game.pendingTask || game.winner !== null}
              onClick={roll}
              className="w-full h-14 bg-white rounded-full text-black font-semibold text-lg shadow-lg ios-btn flex items-center justify-center gap-2 disabled:opacity-40"
            >
              <Dices size={20} />
              {game.extraRoll ? '再掷一次' : '掷骰子'}
            </button>
            <button
              type="button"
              onClick={backToSetup}
              className="w-full h-11 rounded-full bg-white/10 text-gray-200 text-sm font-semibold ios-btn flex items-center justify-center gap-1.5"
            >
              <RotateCcw size={15} />
              更换棋盘 / 重新设置
            </button>
          </div>

          {game.pendingTask && (
            <div className="fixed inset-0 z-[130]">
              <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
              <div className="absolute bottom-0 left-0 right-0 bg-[#1C1C1E] rounded-t-[32px] p-6">
                <div className="w-12 h-1 bg-gray-600 rounded-full mx-auto mb-6" />
                <div className="text-xs text-gray-500">
                  {selectedPreset.name} · {game.pendingTask.title}
                </div>
                <h3 className="text-xl font-bold text-white mt-1">{game.pendingTask.title}</h3>
                <p className="text-white text-lg font-semibold leading-relaxed mt-4">
                  {game.pendingTask.task.text}
                </p>
                <p className="text-xs text-gray-500 mt-3">
                  {players[game.pendingTask.executorSeat]?.name ?? '对方'} 执行
                  {taskEffectLabel(game.pendingTask) ? ` · ${taskEffectLabel(game.pendingTask)}` : ''}
                </p>
                <div className="flex gap-3 mt-6">
                  {game.pendingTask.allowReroll && !game.pendingTask.changed && (
                    <button
                      type="button"
                      onClick={reroll}
                      className="h-14 rounded-full bg-white/10 px-5 text-sm font-semibold text-gray-200 ios-btn"
                    >
                      换一个
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={complete}
                    className="flex-1 h-14 bg-white rounded-full text-black font-semibold text-lg shadow-lg ios-btn"
                  >
                    完成
                  </button>
                </div>
              </div>
            </div>
          )}

          {game.winner !== null && (
            <div className="fixed inset-0 z-[140] flex items-center justify-center p-6">
              <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
              <div className="relative w-full ios-card p-6 border border-white/10 text-center">
                <div className="text-xs text-gray-500">本局结束</div>
                <h3 className="text-2xl font-bold text-white mt-2">
                  {game.players[game.winner]?.name} 胜利
                </h3>
                {selectedPreset.rules?.finishReward && (
                  <p className="text-sm text-gray-400 mt-4 leading-relaxed">
                    {selectedPreset.rules.finishReward}
                  </p>
                )}
                <div className="flex gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => startGame(selectedPreset)}
                    className="flex-1 h-12 rounded-full bg-white text-black font-semibold ios-btn"
                  >
                    再来一局
                  </button>
                  <button
                    type="button"
                    onClick={backToSetup}
                    className="flex-1 h-12 rounded-full bg-white/10 text-gray-200 font-semibold ios-btn"
                  >
                    更换棋盘
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
