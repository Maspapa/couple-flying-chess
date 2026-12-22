import { useState } from 'react';
import { ArrowLeft, ChevronRight, RotateCcw, Shuffle } from 'lucide-react';
import type { Player } from '../../types';
import type { PluginProps } from '../types';

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function TaskCardsView({ players, themes, onSelectTheme, onBack }: PluginProps) {
  const [phase, setPhase] = useState<'setup' | 'playing'>('setup');
  const [turn, setTurn] = useState(0);
  const [round, setRound] = useState(1);
  const [currentTask, setCurrentTask] = useState<string | null>(null);
  const [decks, setDecks] = useState<string[][]>([]);
  const [message, setMessage] = useState<string | null>(null);

  const themeFor = (player: Player) => themes.find(theme => theme.id === player.themeId);
  const ready = players.every(player => (themeFor(player)?.tasks.length ?? 0) > 0);
  const currentPlayer = players[turn] ?? players[0];
  const currentTheme = themeFor(currentPlayer);

  function start() {
    const nextDecks = players.map(player => shuffle(themeFor(player)?.tasks ?? []));
    if (nextDecks.some(deck => deck.length === 0)) {
      setMessage('双方都需要选择有任务的题库');
      return;
    }
    setDecks(nextDecks);
    setTurn(0);
    setRound(1);
    setCurrentTask(null);
    setMessage(null);
    setPhase('playing');
  }

  function draw() {
    if (currentTask) return;
    const theme = themeFor(currentPlayer);
    if (!theme || theme.tasks.length === 0) {
      setMessage('当前题库没有任务，请重新设置');
      return;
    }
    let deck = [...(decks[turn] ?? [])];
    if (deck.length === 0) deck = shuffle(theme.tasks);
    const [task, ...rest] = deck;
    const nextDecks = [...decks];
    nextDecks[turn] = rest;
    setDecks(nextDecks);
    setCurrentTask(task);
    setMessage(null);
  }

  function complete() {
    if (!currentTask) return;
    setCurrentTask(null);
    if (turn >= players.length - 1) {
      setTurn(0);
      setRound(value => value + 1);
    } else {
      setTurn(value => value + 1);
    }
  }

  function restart() {
    setPhase('setup');
    setCurrentTask(null);
    setMessage(null);
    setDecks([]);
    setTurn(0);
    setRound(1);
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-y-auto no-scrollbar pb-24">
      <button
        type="button"
        onClick={onBack}
        className="self-start mb-4 inline-flex items-center gap-1 text-sm text-gray-400 ios-btn"
      >
        <ArrowLeft size={16} />
        返回扩展
      </button>

      {phase === 'setup' && (
        <>
          <p className="text-sm text-gray-400 mb-4">
            双方各选一个主题包，然后轮流从自己的题库里抽任务卡。抽过的卡一局内不会重复。
          </p>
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
                      className="w-11 h-11 rounded-full grid place-items-center text-white font-bold shadow-lg"
                      style={{ backgroundColor: player.color }}
                    >
                      {player.role === 'male' ? '男' : '女'}
                    </div>
                    <div>
                      <div className="text-white font-semibold">{player.name}</div>
                      <div className="text-xs text-gray-500 mt-1">
                        {theme ? `${theme.name} · ${theme.tasks.length} 张` : '未选择主题'}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="text-gray-600 shrink-0" size={20} />
                </button>
              );
            })}
          </div>
          {message && <p className="text-xs text-red-400 mt-3">{message}</p>}
          <div className="flex-1" />
          <button
            type="button"
            disabled={!ready}
            onClick={start}
            className="w-full h-14 bg-white rounded-full text-black font-semibold text-lg shadow-lg ios-btn mt-6 disabled:opacity-40"
          >
            开始抽卡
          </button>
        </>
      )}

      {phase === 'playing' && currentPlayer && (
        <>
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs text-gray-500">第 {round} 轮</span>
            <span className="text-xs text-gray-500">
              当前题库剩余 {decks[turn]?.length ?? 0} 张
            </span>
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
              <div className="text-xs text-gray-500 mt-0.5">{currentTheme?.name}</div>
            </div>
          </div>

          <div className="ios-card p-6 border border-white/5 min-h-[220px] flex items-center justify-center">
            {currentTask ? (
              <p className="text-white text-lg font-semibold leading-relaxed text-center">{currentTask}</p>
            ) : (
              <p className="text-gray-500 text-sm text-center">点击下方按钮抽一张任务卡</p>
            )}
          </div>

          {message && <p className="text-xs text-red-400 mt-3">{message}</p>}

          <div className="flex-1" />
          <div className="space-y-3 mt-6">
            {currentTask ? (
              <button
                type="button"
                onClick={complete}
                className="w-full h-14 bg-white rounded-full text-black font-semibold text-lg shadow-lg ios-btn"
              >
                完成，轮到{players[(turn + 1) % players.length]?.name}
              </button>
            ) : (
              <button
                type="button"
                onClick={draw}
                className="w-full h-14 bg-white rounded-full text-black font-semibold text-lg shadow-lg ios-btn flex items-center justify-center gap-2"
              >
                <Shuffle size={19} />
                抽一张任务卡
              </button>
            )}
            <button
              type="button"
              onClick={restart}
              className="w-full h-11 rounded-full bg-white/10 text-gray-200 text-sm font-semibold ios-btn flex items-center justify-center gap-1.5"
            >
              <RotateCcw size={15} />
              重新选主题
            </button>
          </div>
        </>
      )}
    </div>
  );
}
