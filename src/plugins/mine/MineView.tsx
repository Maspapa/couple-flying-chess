import { useState } from 'react';
import {
  ArrowLeft,
  Bomb,
  CheckCircle2,
  Circle,
  Flame,
  MessageCircleQuestion,
  Sparkles
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Player } from '../../types';
import type { PluginProps } from '../types';
import { useContent } from '../../content/context';
import type { TruthDarePack } from '../../content/types';

type MineTileType = 'bomb' | 'truth' | 'dare' | 'blank' | 'theme';
type TaskKind = 'truth' | 'dare' | 'theme';

interface MineTile {
  type: MineTileType;
  revealed: boolean;
}

interface PendingTask {
  title: string;
  hint: string;
  text: string;
}

const TILE_META: Record<MineTileType, { label: string; icon: LucideIcon; className: string }> = {
  bomb: {
    label: '炸弹',
    icon: Bomb,
    className: 'bg-[#3A1F1F] text-[#FF453A] border-[#FF453A]/30'
  },
  truth: {
    label: '真心话',
    icon: MessageCircleQuestion,
    className: 'bg-[#102B3A] text-[#64D2FF] border-[#64D2FF]/30'
  },
  dare: {
    label: '大冒险',
    icon: Flame,
    className: 'bg-[#35230A] text-[#FF9F0A] border-[#FF9F0A]/30'
  },
  blank: {
    label: '空白',
    icon: CheckCircle2,
    className: 'bg-[#1C1C1E] text-gray-500 border-white/5'
  },
  theme: {
    label: '主题',
    icon: Sparkles,
    className: 'bg-[#221634] text-[#BF5AF2] border-[#BF5AF2]/30'
  }
};

const TILE_COUNTS: Array<[MineTileType, number]> = [
  ['bomb', 7],
  ['truth', 8],
  ['dare', 8],
  ['blank', 5],
  ['theme', 8]
];

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateMineBoard(): MineTile[] {
  const types = TILE_COUNTS.flatMap(([type, count]) =>
    Array.from({ length: count }, () => type)
  );
  return shuffle(types).map(type => ({ type, revealed: false }));
}

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function MineView({ players, themes, onSelectTheme, onBack }: PluginProps) {
  const { packs } = useContent();
  const truthDarePacks = packs.filter((pack): pack is TruthDarePack => pack.kind === 'truth-dare');
  const [phase, setPhase] = useState<'setup' | 'playing'>('setup');
  const [selectedLibraryId, setSelectedLibraryId] = useState<string | null>(null);
  const [tiles, setTiles] = useState<MineTile[]>([]);
  const [turn, setTurn] = useState(0);
  const [round, setRound] = useState(1);
  const [pendingTask, setPendingTask] = useState<PendingTask | null>(null);
  const [bombChoice, setBombChoice] = useState<{ chooserIndex: number } | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const library = truthDarePacks.find(item => item.id === selectedLibraryId) ?? truthDarePacks[0] ?? null;
  const themeFor = (player: Player) => themes.find(theme => theme.id === player.themeId);
  const ready = players.every(player => (themeFor(player)?.tasks.length ?? 0) > 0) && !!library;
  const currentPlayer = players[turn] ?? players[0];
  const remaining = tiles.filter(tile => !tile.revealed).length;

  function advanceTurn() {
    if (turn >= players.length - 1) {
      setTurn(0);
      setRound(value => value + 1);
    } else {
      setTurn(value => value + 1);
    }
  }

  function createTask(kind: TaskKind, player: Player, prefix = ''): PendingTask {
    if (kind === 'theme') {
      const theme = themeFor(player);
      if (!theme || theme.tasks.length === 0) {
        return { title: '主题任务', hint: '没有可用主题', text: '当前玩家还没有选择主题，请重新开始' };
      }
      return {
        title: '主题任务',
        hint: `来自「${theme.name}」${prefix ? ` · ${prefix}` : ''}`,
        text: pickRandom(theme.tasks)
      };
    }

    const list = library ? (kind === 'truth' ? library.truth : library.dare) : [];
    if (list.length === 0) {
      return {
        title: kind === 'truth' ? '真心话' : '大冒险',
        hint: library?.name ?? '题库',
        text: '题库没有可用题目'
      };
    }
    return {
      title: kind === 'truth' ? '真心话' : '大冒险',
      hint: `${library?.name ?? '题库'}${prefix ? ` · ${prefix}` : ''}`,
      text: pickRandom(list)
    };
  }

  function start() {
    if (!ready) {
      setMessage('双方都需要选择一个有任务的题库');
      return;
    }
    setTiles(generateMineBoard());
    setTurn(0);
    setRound(1);
    setPendingTask(null);
    setBombChoice(null);
    setMessage(null);
    setPhase('playing');
  }

  function restart() {
    setPhase('setup');
    setTiles([]);
    setPendingTask(null);
    setBombChoice(null);
    setMessage(null);
    setTurn(0);
    setRound(1);
  }

  function revealTile(index: number) {
    if (phase !== 'playing' || pendingTask || bombChoice) return;
    const tile = tiles[index];
    if (!tile || tile.revealed) return;

    setTiles(prev =>
      prev.map((item, itemIndex) => (itemIndex === index ? { ...item, revealed: true } : item))
    );
    setMessage(null);

    if (tile.type === 'blank') {
      const nextPlayer = players[(turn + 1) % players.length];
      advanceTurn();
      setMessage(`空白格，轮到 ${nextPlayer?.name ?? '下一位'}`);
      return;
    }

    if (tile.type === 'bomb') {
      setBombChoice({ chooserIndex: turn === 0 ? 1 : 0 });
      return;
    }

    setPendingTask(createTask(tile.type, currentPlayer));
  }

  function chooseBombTask(kind: TaskKind) {
    if (!bombChoice) return;
    const chooser = players[bombChoice.chooserIndex];
    setBombChoice(null);
    setPendingTask(createTask(kind, currentPlayer, `由 ${chooser?.name ?? '对方'} 指定`));
  }

  function completeTask() {
    setPendingTask(null);
    setMessage(null);
    advanceTurn();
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
        {phase === 'playing' && (
          <button
            type="button"
            onClick={restart}
            className="h-8 px-3 rounded-full bg-white/10 text-xs font-semibold text-gray-200 ios-btn"
          >
            重新开始
          </button>
        )}
      </div>

      {phase === 'setup' && (
        <>
          <p className="text-sm text-gray-400 mb-4">
            {`${players[0]?.name ?? '男方'} 和 ${players[1]?.name ?? '女方'} 各选一个主题，翻开 6×6 方格执行任务；翻到炸弹时由对方指定任务类型。`}
          </p>

          <h3 className="text-sm font-semibold text-white mb-2">真心话 / 大冒险题库</h3>
          <p className="text-[11px] text-gray-600 mb-2">与「真心话大冒险」共用题库，可在那边导入自定义题库。</p>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-4">
            {truthDarePacks.map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedLibraryId(item.id)}
                className={`shrink-0 rounded-full px-3 py-2 text-xs font-semibold ios-btn ${
                  item.id === library?.id ? 'bg-white text-black' : 'bg-white/10 text-gray-300'
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>

          <h3 className="text-sm font-semibold text-white mb-2">主题任务题库</h3>
          <div className="space-y-3">
            {players.map(player => {
              const theme = themeFor(player);
              return (
                <button
                  key={player.id}
                  type="button"
                  onClick={() => onSelectTheme(player.id)}
                  className="ios-card w-full p-4 border border-white/5 ios-btn flex items-center justify-between text-left"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-full grid place-items-center text-white font-bold"
                      style={{ backgroundColor: player.color }}
                    >
                      {player.role === 'male' ? '男' : '女'}
                    </div>
                    <div>
                      <div className="text-white font-semibold">{player.name}</div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {theme ? `${theme.name} · ${theme.tasks.length} 张` : '未选择主题'}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">点击选择</span>
                </button>
              );
            })}
          </div>

          {message && <p className="text-xs text-red-400 mt-3">{message}</p>}
          <button
            type="button"
            disabled={!ready}
            onClick={start}
            className="w-full h-14 bg-white rounded-full text-black font-semibold text-lg shadow-lg ios-btn mt-6 disabled:opacity-40"
          >
            开始扫雷
          </button>
        </>
      )}

      {phase === 'playing' && currentPlayer && (
        <>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-gray-500">第 {round} 轮</span>
            <span className="text-xs text-gray-500">剩余方格 {remaining}</span>
          </div>

          <div className="flex items-center gap-3 mb-4">
            <div
              className="w-11 h-11 rounded-full grid place-items-center text-white font-bold shadow-lg"
              style={{ backgroundColor: currentPlayer.color }}
            >
              {currentPlayer.role === 'male' ? '男' : '女'}
            </div>
            <div>
              <div className="text-white font-semibold">{currentPlayer.name} 的回合</div>
              <div className="text-xs text-gray-500 mt-0.5">{library?.name ?? '未选择题库'}</div>
            </div>
          </div>

          <div className="ios-card p-3 border border-white/5">
            <div className="grid grid-cols-6 gap-2">
              {tiles.map((tile, index) => {
                const meta = TILE_META[tile.type];
                const Icon = tile.revealed ? meta.icon : Circle;
                return (
                  <button
                    key={index}
                    type="button"
                    disabled={tile.revealed || remaining === 0 || !!pendingTask || !!bombChoice}
                    onClick={() => revealTile(index)}
                    aria-label={tile.revealed ? meta.label : `翻开第 ${index + 1} 格`}
                    className={`relative aspect-square rounded-2xl border flex flex-col items-center justify-center transition-colors ios-btn ${
                      tile.revealed
                        ? meta.className
                        : 'bg-[#1C1C1E] text-gray-500 border-white/5'
                    }`}
                  >
                    <Icon size={tile.revealed ? 22 : 16} />
                    <span className="mt-1 text-[10px] font-bold leading-none">
                      {tile.revealed ? meta.label : index + 1}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-[11px] text-gray-500 mt-3 leading-relaxed">
            7 个炸弹 · 8 个真心话 · 8 个大冒险 · 8 个主题任务 · 5 个空白格
          </p>
          {message && <p className="text-xs text-gray-300 mt-3">{message}</p>}
          {remaining === 0 && (
            <div className="ios-card p-4 border border-white/5 mt-4 text-center">
              <div className="text-white font-semibold">全部方格都翻完了</div>
              <button
                type="button"
                onClick={restart}
                className="mt-3 h-9 px-4 rounded-full bg-white text-black text-sm font-semibold ios-btn"
              >
                再来一局
              </button>
            </div>
          )}
        </>
      )}

      {bombChoice && currentPlayer && (
        <div className="fixed inset-0 z-[120]">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
          <div className="absolute bottom-0 left-0 right-0 bg-[#1C1C1E] rounded-t-[32px] p-6">
            <div className="w-12 h-1 bg-gray-600 rounded-full mx-auto mb-6" />
            <h3 className="text-xl font-bold text-white">炸弹！</h3>
            <p className="text-sm text-gray-400 mt-2">
              {players[bombChoice.chooserIndex]?.name ?? '对方'} 为 {currentPlayer.name} 指定任务类型
            </p>
            <div className="grid grid-cols-3 gap-2 mt-5">
              <button
                type="button"
                onClick={() => chooseBombTask('truth')}
                className="h-14 rounded-2xl bg-[#102B3A] text-[#64D2FF] font-semibold ios-btn"
              >
                真心话
              </button>
              <button
                type="button"
                onClick={() => chooseBombTask('dare')}
                className="h-14 rounded-2xl bg-[#35230A] text-[#FF9F0A] font-semibold ios-btn"
              >
                大冒险
              </button>
              <button
                type="button"
                onClick={() => chooseBombTask('theme')}
                className="h-14 rounded-2xl bg-[#221634] text-[#BF5AF2] font-semibold ios-btn"
              >
                主题任务
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingTask && currentPlayer && (
        <div className="fixed inset-0 z-[130]">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
          <div className="absolute bottom-0 left-0 right-0 bg-[#1C1C1E] rounded-t-[32px] p-6">
            <div className="w-12 h-1 bg-gray-600 rounded-full mx-auto mb-6" />
            <div className="text-xs text-gray-500">{pendingTask.hint}</div>
            <h3 className="text-xl font-bold text-white mt-1">{pendingTask.title}</h3>
            <p className="text-white text-lg font-semibold leading-relaxed mt-4">{pendingTask.text}</p>
            <p className="text-xs text-gray-500 mt-3">{currentPlayer.name} 执行</p>
            <button
              type="button"
              onClick={completeTask}
              className="w-full h-14 bg-white rounded-full text-black font-semibold text-lg shadow-lg ios-btn mt-6"
            >
              完成，轮到{players[(turn + 1) % players.length]?.name}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
