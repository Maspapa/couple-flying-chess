import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { ArrowLeft, Dices, RotateCcw, Sparkles, Upload } from 'lucide-react';
import { useContent } from '../../content/context';
import { parseContentFile } from '../../content/import';
import type { DiceActionPack, DiceBodyPack } from '../../content/types';
import type { PluginProps } from '../types';

function pickRandomIndex(length: number, previous: number | null): number {
  if (length <= 1) return 0;
  let next = Math.floor(Math.random() * length);
  if (next === previous) {
    next = (next + 1 + Math.floor(Math.random() * (length - 1))) % length;
  }
  return next;
}

export function DiceView({ players, onBack }: PluginProps) {
  const { packs, importPacks, removePack } = useContent();
  const actionPacks = packs.filter((pack): pack is DiceActionPack => pack.kind === 'dice-action');
  const bodyPacks = packs.filter((pack): pack is DiceBodyPack => pack.kind === 'dice-body');
  const [phase, setPhase] = useState<'setup' | 'playing'>('setup');
  const [actionLibraryId, setActionLibraryId] = useState<string | null>(null);
  const [bodyLibraryId, setBodyLibraryId] = useState<string | null>(null);
  const [turn, setTurn] = useState(0);
  const [round, setRound] = useState(1);
  const [result, setResult] = useState<{ action: string; body: string } | null>(null);
  const [rolling, setRolling] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);
  const lastActionIndex = useRef<number | null>(null);
  const lastBodyIndex = useRef<number | null>(null);

  const actionLibrary =
    actionPacks.find(item => item.id === actionLibraryId) ?? actionPacks[0] ?? null;
  const bodyLibrary =
    bodyPacks.find(item => item.id === bodyLibraryId) ?? bodyPacks[0] ?? null;
  const currentPlayer = players[turn] ?? players[0];
  const actionWords = actionLibrary?.words ?? [];
  const bodyWords = bodyLibrary?.words ?? [];
  const ready = actionWords.length > 0 && bodyWords.length > 0;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  function start() {
    if (!ready) return;
    setTurn(0);
    setRound(1);
    setResult(null);
    setRolling(false);
    setPhase('playing');
    lastActionIndex.current = null;
    lastBodyIndex.current = null;
  }

  function roll() {
    if (rolling || !ready) return;
    setResult(null);
    setRolling(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      const actionIndex = pickRandomIndex(actionWords.length, lastActionIndex.current);
      const bodyIndex = pickRandomIndex(bodyWords.length, lastBodyIndex.current);
      lastActionIndex.current = actionIndex;
      lastBodyIndex.current = bodyIndex;
      setResult({ action: actionWords[actionIndex], body: bodyWords[bodyIndex] });
      setRolling(false);
      timerRef.current = null;
    }, 650);
  }

  function complete() {
    if (!result) return;
    setResult(null);
    if (turn >= players.length - 1) {
      setTurn(0);
      setRound(value => value + 1);
    } else {
      setTurn(value => value + 1);
    }
  }

  function restart() {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
    setPhase('setup');
    setResult(null);
    setRolling(false);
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
      const importedAction = result.items.find(item => item.kind === 'dice-action');
      const importedBody = result.items.find(item => item.kind === 'dice-body');
      if (importedAction) setActionLibraryId(importedAction.id);
      if (importedBody) setBodyLibraryId(importedBody.id);
      if (importedAction || importedBody) {
        setNotice({ kind: 'ok', text: '词库已导入，可以在下方选择使用' });
      } else {
        setNotice({ kind: 'ok', text: '内容包已导入，但里面没有骰子词库' });
      }
    } catch (error) {
      setNotice({ kind: 'error', text: error instanceof Error ? error.message : '导入失败' });
    }
  }

  function handleDelete(id: string) {
    if (!confirm('删除这个自定义词库？')) return;
    if (removePack(id)) {
      if (actionLibraryId === id) setActionLibraryId(null);
      if (bodyLibraryId === id) setBodyLibraryId(null);
      setNotice({ kind: 'ok', text: '已删除自定义词库' });
    }
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-y-auto no-scrollbar pb-24">
      <div className="mb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 text-sm text-gray-400 ios-btn"
        >
          <ArrowLeft size={16} />
          返回扩展
        </button>
      </div>

      {phase === 'setup' && (
        <>
          <p className="text-sm text-gray-400 mb-3">
            分别为上骰子和下骰子选择题库，然后双方轮流掷骰。
          </p>
          <div className="flex items-center gap-2 mb-4">
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="h-9 px-4 rounded-full bg-white/10 text-gray-200 text-xs font-semibold ios-btn flex items-center gap-1.5"
            >
              <Upload size={14} />
              导入词库
            </button>
            <span className="text-[11px] text-gray-600">支持 v2 内容包 JSON</span>
            <input ref={fileInput} type="file" accept=".json" className="hidden" data-testid="dice-import" onChange={handleImport} />
          </div>
          {notice && (
            <p className={`text-xs mb-3 ${notice.kind === 'error' ? 'text-red-400' : 'text-green-400'}`}>
              {notice.text}
            </p>
          )}

          <h3 className="text-sm font-semibold text-white mb-2">上骰子 · 动作词库</h3>
          <div className="space-y-3 mb-5">
            {actionPacks.map(item => {
              const selected = item.id === actionLibrary?.id;
              return (
                <div key={item.id} className="flex items-start gap-2">
                  <button
                    type="button"
                    onClick={() => setActionLibraryId(item.id)}
                    className={`ios-card flex-1 p-4 border ios-btn text-left ${
                      selected ? 'border-white/30 bg-white/10' : 'border-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-white font-semibold">{item.name}</div>
                      <span className="text-[10px] text-gray-500">{item.words.length} 个词</span>
                    </div>
                    {item.description && <div className="text-xs text-gray-500 mt-1">{item.description}</div>}
                    <div className="text-xs text-gray-400 mt-2 leading-relaxed">
                      {item.words.join(' · ')}
                    </div>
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

          <h3 className="text-sm font-semibold text-white mb-2">下骰子 · 部位词库</h3>
          <div className="space-y-3">
            {bodyPacks.map(item => {
              const selected = item.id === bodyLibrary?.id;
              return (
                <div key={item.id} className="flex items-start gap-2">
                  <button
                    type="button"
                    onClick={() => setBodyLibraryId(item.id)}
                    className={`ios-card flex-1 p-4 border ios-btn text-left ${
                      selected ? 'border-white/30 bg-white/10' : 'border-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-white font-semibold">{item.name}</div>
                      <span className="text-[10px] text-gray-500">{item.words.length} 个词</span>
                    </div>
                    {item.description && <div className="text-xs text-gray-500 mt-1">{item.description}</div>}
                    <div className="text-xs text-gray-400 mt-2 leading-relaxed">
                      {item.words.join(' · ')}
                    </div>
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

          <button
            type="button"
            disabled={!ready}
            onClick={start}
            className="w-full h-14 bg-white rounded-full text-black font-semibold text-lg shadow-lg ios-btn mt-6 flex items-center justify-center gap-2 disabled:opacity-40"
          >
            <Dices size={20} />
            开始掷骰子
          </button>
        </>
      )}

      {phase === 'playing' && currentPlayer && (
        <>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-gray-500">第 {round} 轮</span>
            <span className="text-xs text-gray-500 text-right">
              {actionLibrary?.name ?? '未选动作'} · {bodyLibrary?.name ?? '未选部位'}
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
              <div className="text-xs text-gray-500 mt-0.5">掷出动作和部位</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="ios-card p-4 border border-white/5 min-h-[150px] flex flex-col items-center justify-center text-center">
              <div className="text-[11px] font-bold tracking-widest text-[#FF9F0A]">上骰子</div>
              <div className={`text-2xl font-black text-white mt-3 break-words leading-tight ${rolling ? 'animate-pulse' : ''}`}>
                {rolling ? '…' : result?.action ?? '待掷'}
              </div>
              <div className="text-[11px] text-gray-500 mt-3">动作</div>
            </div>
            <div className="ios-card p-4 border border-white/5 min-h-[150px] flex flex-col items-center justify-center text-center">
              <div className="text-[11px] font-bold tracking-widest text-[#64D2FF]">下骰子</div>
              <div className={`text-2xl font-black text-white mt-3 break-words leading-tight ${rolling ? 'animate-pulse' : ''}`}>
                {rolling ? '…' : result?.body ?? '待掷'}
              </div>
              <div className="text-[11px] text-gray-500 mt-3">部位</div>
            </div>
          </div>

          <div className="ios-card p-4 border border-white/5 mt-4 min-h-[72px] flex items-center justify-center text-center">
            {rolling ? (
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Sparkles size={16} className="animate-pulse" />
                骰子旋转中…
              </div>
            ) : result ? (
              <div>
                <div className="text-[11px] text-gray-500">本轮结果</div>
                <div className="text-white font-semibold mt-1">
                  {result.action} → {result.body}
                </div>
              </div>
            ) : (
              <div className="text-sm text-gray-500">点击下方按钮掷骰子</div>
            )}
          </div>

          <div className="flex-1" />
          <div className="space-y-3 mt-6">
            {result ? (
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
                onClick={roll}
                disabled={rolling || !ready}
                className="w-full h-14 bg-white rounded-full text-black font-semibold text-lg shadow-lg ios-btn flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Dices size={20} />
                {rolling ? '掷骰中…' : '掷骰子'}
              </button>
            )}
            <button
              type="button"
              onClick={restart}
              className="w-full h-11 rounded-full bg-white/10 text-gray-200 text-sm font-semibold ios-btn flex items-center justify-center gap-1.5"
            >
              <RotateCcw size={15} />
              重新选词库
            </button>
          </div>
        </>
      )}
    </div>
  );
}
