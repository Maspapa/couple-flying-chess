import { useRef, useState, type ChangeEvent } from 'react';
import { ArrowLeft, RotateCcw, Sparkles, Upload } from 'lucide-react';
import type { TruthDarePack } from '../../content/types';
import { useContent } from '../../content/context';
import { parseContentFile } from '../../content/import';
import type { PluginProps } from '../types';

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
  const { packs, importPacks, removePack } = useContent();
  const truthDarePacks = packs.filter((pack): pack is TruthDarePack => pack.kind === 'truth-dare');
  const [phase, setPhase] = useState<'setup' | 'playing'>('setup');
  const [libraryId, setLibraryId] = useState<string | null>(null);
  const [turn, setTurn] = useState(0);
  const [round, setRound] = useState(1);
  const [current, setCurrent] = useState<{ type: DrawType; text: string } | null>(null);
  const [decks, setDecks] = useState<{ truth: string[]; dare: string[] }>({ truth: [], dare: [] });
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const library = truthDarePacks.find(item => item.id === libraryId) ?? truthDarePacks[0] ?? null;
  const currentPlayer = players[turn] ?? players[0];

  function start() {
    if (!library) return;
    setDecks({ truth: shuffle(library.truth), dare: shuffle(library.dare) });
    setTurn(0);
    setRound(1);
    setCurrent(null);
    setPhase('playing');
  }

  function choose(type: DrawType) {
    if (current || !library) return;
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

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setNotice(null);
    try {
      const drafts = await parseContentFile(file);
      const result = importPacks(drafts);
      const imported = result.items.find(item => item.kind === 'truth-dare');
      if (imported) {
        setLibraryId(imported.id);
        const action = imported.updated ? '更新' : '导入';
        setNotice({ kind: 'ok', text: `已${action}真心话题库：${imported.name}` });
      } else {
        setNotice({ kind: 'ok', text: '内容包已导入，但里面没有真心话题库' });
      }
    } catch (error) {
      setNotice({ kind: 'error', text: error instanceof Error ? error.message : '导入失败' });
    }
  }

  function handleDelete(id: string) {
    if (!confirm('删除这个自定义题库？')) return;
    if (removePack(id)) {
      if (libraryId === id) setLibraryId(null);
      setNotice({ kind: 'ok', text: '已删除自定义题库' });
    }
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
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-gray-400">
              选一套题库。轮到谁，谁在真心话和大冒险之间选一个，抽过的题一局内不重复。
            </p>
          </div>
          <div className="flex items-center gap-2 mb-4">
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="h-9 px-4 rounded-full bg-white/10 text-gray-200 text-xs font-semibold ios-btn flex items-center gap-1.5"
            >
              <Upload size={14} />
              导入题库
            </button>
            <span className="text-[11px] text-gray-600">支持 v2 内容包 JSON</span>
            <input
              ref={fileInput}
              type="file"
              accept=".json"
              className="hidden"
              data-testid="truth-dare-import"
              onChange={handleImport}
            />
          </div>
          {notice && (
            <p className={`text-xs mb-3 ${notice.kind === 'error' ? 'text-red-400' : 'text-green-400'}`}>
              {notice.text}
            </p>
          )}
          {truthDarePacks.length === 0 && (
            <p className="text-sm text-gray-400">还没有真心话题库，请导入一个。</p>
          )}
          <div className="space-y-3">
            {truthDarePacks.map(item => {
              const selected = item.id === library?.id;
              return (
                <div key={item.id} className="flex items-start gap-2">
                  <button
                    type="button"
                    onClick={() => setLibraryId(item.id)}
                    className={`ios-card flex-1 p-4 border ios-btn text-left ${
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
                  {!item.builtIn && (
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="shrink-0 h-8 px-3 rounded-full bg-white/10 text-[11px] text-gray-300 ios-btn"
                    >
                      删除
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex-1" />
          <button
            type="button"
            disabled={!library}
            onClick={start}
            className="w-full h-14 bg-white rounded-full text-black font-semibold text-lg shadow-lg ios-btn mt-6 disabled:opacity-40"
          >
            开始真心话大冒险
          </button>
        </>
      )}

      {phase === 'playing' && currentPlayer && library && (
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
