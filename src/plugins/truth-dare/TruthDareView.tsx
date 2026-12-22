import { useState } from 'react';
import { ArrowLeft, RotateCcw, Sparkles } from 'lucide-react';
import type { PluginProps } from '../types';
import { TRUTH_DARE_LIBRARIES } from './libraries';

type DrawType = 'truth' | 'dare';

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function TruthDareView({ players, onBack }: PluginProps) {
  const [phase, setPhase] = useState<'setup' | 'playing'>('setup');
  const [libraryId, setLibraryId] = useState(TRUTH_DARE_LIBRARIES[0].id);
  const [turn, setTurn] = useState(0);
  const [round, setRound] = useState(1);
  const [current, setCurrent] = useState<{ type: DrawType; text: string } | null>(null);
  const [decks, setDecks] = useState<{ truth: string[]; dare: string[] }>({ truth: [], dare: [] });

  const library = TRUTH_DARE_LIBRARIES.find(item => item.id === libraryId) ?? TRUTH_DARE_LIBRARIES[0];
  const currentPlayer = players[turn] ?? players[0];

  function start() {
    setDecks({ truth: shuffle(library.truth), dare: shuffle(library.dare) });
    setTurn(0);
    setRound(1);
    setCurrent(null);
    setPhase('playing');
  }

  function choose(type: DrawType) {
    if (current) return;
    let deck = [...decks[type]];
    if (deck.length === 0) deck = shuffle(library[type]);
    const [text, ...rest] = deck;
    if (!text) return;
    setDecks(prev => ({ ...prev, [type]: rest }));
    setCurrent({ type, text });
  }

  function complete() {
    if (!current) return;
    setCurrent(null);
    if (turn >= players.length - 1) {
      setTurn(0);
      setRound(value => value + 1);
    } else {
      setTurn(value => value + 1);
    }
  }

  function restart() {
    setPhase('setup');
    setCurrent(null);
    setDecks({ truth: [], dare: [] });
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
            选一套题库。轮到谁，谁在真心话和大冒险之间选一个，抽过的题一局内不重复。
          </p>
          <div className="space-y-3">
            {TRUTH_DARE_LIBRARIES.map(item => {
              const selected = item.id === library.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLibraryId(item.id)}
                  className={`ios-card w-full p-4 border ios-btn text-left ${
                    selected ? 'border-white/30 bg-white/10' : 'border-white/5'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-white font-semibold">{item.name}</div>
                    <span className="text-[10px] text-gray-500">
                      真心话 {item.truth.length} · 大冒险 {item.dare.length}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">{item.description}</div>
                </button>
              );
            })}
          </div>
          <div className="flex-1" />
          <button
            type="button"
            onClick={start}
            className="w-full h-14 bg-white rounded-full text-black font-semibold text-lg shadow-lg ios-btn mt-6"
          >
            开始真心话大冒险
          </button>
        </>
      )}

      {phase === 'playing' && currentPlayer && (
        <>
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs text-gray-500">第 {round} 轮 · {library.name}</span>
            <span className="text-xs text-gray-500">
              真心话 {decks.truth.length} · 大冒险 {decks.dare.length}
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
              <div className="text-xs text-gray-500 mt-0.5">选择一个挑战</div>
            </div>
          </div>

          <div className="ios-card p-6 border border-white/5 min-h-[220px] flex items-center justify-center">
            {current ? (
              <div className="text-center">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white mb-4">
                  <Sparkles size={14} />
                  {current.type === 'truth' ? '真心话' : '大冒险'}
                </div>
                <p className="text-white text-lg font-semibold leading-relaxed">{current.text}</p>
              </div>
            ) : (
              <p className="text-gray-500 text-sm text-center">选择真心话或大冒险，抽一道题</p>
            )}
          </div>

          <div className="flex-1" />
          <div className="space-y-3 mt-6">
            {current ? (
              <button
                type="button"
                onClick={complete}
                className="w-full h-14 bg-white rounded-full text-black font-semibold text-lg shadow-lg ios-btn"
              >
                完成，轮到{players[(turn + 1) % players.length]?.name}
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => choose('truth')}
                  className="h-16 rounded-2xl bg-white text-black font-semibold text-base shadow-lg ios-btn"
                >
                  真心话
                </button>
                <button
                  type="button"
                  onClick={() => choose('dare')}
                  className="h-16 rounded-2xl bg-white text-black font-semibold text-base shadow-lg ios-btn"
                >
                  大冒险
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={restart}
              className="w-full h-11 rounded-full bg-white/10 text-gray-200 text-sm font-semibold ios-btn flex items-center justify-center gap-1.5"
            >
              <RotateCcw size={15} />
              重新选择题库
            </button>
          </div>
        </>
      )}
    </div>
  );
}
