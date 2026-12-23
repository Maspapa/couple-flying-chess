import { useState } from 'react';
import { ArrowLeft, MessageCircle, RefreshCw } from 'lucide-react';
import type { PluginProps } from '../types';
import { SMALL_TALK_QUESTIONS } from './questions';

function shuffledOrder(length: number): number[] {
  const order = Array.from({ length }, (_, index) => index);
  for (let index = order.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [order[index], order[swapIndex]] = [order[swapIndex], order[index]];
  }
  return order;
}

export function SmallTalkView({ onBack }: PluginProps) {
  const [order, setOrder] = useState<number[]>(() => shuffledOrder(SMALL_TALK_QUESTIONS.length));
  const [cursor, setCursor] = useState(0);
  const current = SMALL_TALK_QUESTIONS[order[cursor]];

  function nextQuestion() {
    if (order.length === 0) return;
    if (cursor < order.length - 1) {
      setCursor(value => value + 1);
      return;
    }

    const nextOrder = shuffledOrder(order.length);
    if (nextOrder.length > 1 && nextOrder[0] === order[cursor]) {
      [nextOrder[0], nextOrder[1]] = [nextOrder[1], nextOrder[0]];
    }
    setOrder(nextOrder);
    setCursor(0);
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

      {current ? (
        <>
          <div className="flex-1 flex flex-col justify-center py-4">
            <div className="flex justify-center mb-4">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-[11px] text-gray-400">
                <MessageCircle size={13} />
                随机话题
              </div>
            </div>

            <div className="ios-card p-6 border border-white/10 min-h-[240px] flex flex-col items-center justify-center text-center">
              {current.adult && (
                <span className="mb-4 rounded-full bg-[#FF453A]/15 px-3 py-1 text-[11px] font-semibold text-[#FF6961]">
                  18+ · 成人话题
                </span>
              )}
              <p
                data-testid="small-talk-question"
                className="text-[21px] leading-[1.7] font-semibold text-white break-words"
              >
                {current.text}
              </p>
            </div>

            <p className="text-center text-xs text-gray-500 mt-4">
              不想聊这个，就换一个；不用勉强。
            </p>
          </div>

          <button
            type="button"
            onClick={nextQuestion}
            className="w-full h-14 bg-white rounded-full text-black font-semibold text-lg shadow-lg ios-btn flex items-center justify-center gap-2"
          >
            <RefreshCw size={19} />
            换一个
          </button>
        </>
      ) : (
        <div className="flex-1 grid place-items-center">
          <p className="text-sm text-gray-500">题库暂时是空的。</p>
        </div>
      )}
    </div>
  );
}
