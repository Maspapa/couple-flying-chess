import { useRef, useState } from 'react';
import { ArrowLeft, ImageIcon, Shuffle } from 'lucide-react';
import type { PluginProps } from '../types';
import { POSE_IMAGES } from './poseImages';

export function PoseView({ players, onBack }: PluginProps) {
  const [phase, setPhase] = useState<'setup' | 'playing'>('setup');
  const [turn, setTurn] = useState(0);
  const [round, setRound] = useState(1);
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const lastIndexRef = useRef<number | null>(null);

  const currentPlayer = players[turn] ?? players[0];
  const imageSrc = currentIndex === null ? null : POSE_IMAGES[currentIndex];

  function pickIndex(): number | null {
    if (POSE_IMAGES.length === 0) return null;
    let index = Math.floor(Math.random() * POSE_IMAGES.length);
    if (POSE_IMAGES.length > 1 && index === lastIndexRef.current) {
      index = (index + 1 + Math.floor(Math.random() * (POSE_IMAGES.length - 1))) % POSE_IMAGES.length;
    }
    lastIndexRef.current = index;
    return index;
  }

  function start() {
    setTurn(0);
    setRound(1);
    setCurrentIndex(null);
    lastIndexRef.current = null;
    setPhase('playing');
  }

  function draw() {
    const index = pickIndex();
    if (index !== null) setCurrentIndex(index);
  }

  function complete() {
    if (currentIndex === null) return;
    setCurrentIndex(null);
    if (turn >= players.length - 1) {
      setTurn(0);
      setRound(value => value + 1);
    } else {
      setTurn(value => value + 1);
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
          <p className="text-sm text-gray-400 mb-4">
            轮流抽取姿势卡，抽到后双方按卡面完成。图库共 {POSE_IMAGES.length} 张。
          </p>

          <div className="ios-card p-5 border border-white/5 min-h-[240px] flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 rounded-[24px] bg-white/5 flex items-center justify-center mb-5">
              <ImageIcon className="text-[#FFD60A]" size={38} />
            </div>
            <div className="text-2xl font-bold text-white">姿势卡</div>
            <div className="text-sm text-gray-500 mt-2">抽到哪张就按哪张来</div>
          </div>

          <div className="flex-1" />
          <button
            type="button"
            disabled={POSE_IMAGES.length === 0}
            onClick={start}
            className="w-full h-14 bg-white rounded-full text-black font-semibold text-lg shadow-lg ios-btn mt-6 disabled:opacity-40"
          >
            开始抽姿势卡
          </button>
        </>
      )}

      {phase === 'playing' && currentPlayer && (
        <>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-gray-500">第 {round} 轮</span>
            <span className="text-xs text-gray-500">共 {POSE_IMAGES.length} 张</span>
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
              <div className="text-xs text-gray-500 mt-0.5">抽一张姿势卡</div>
            </div>
          </div>

          {imageSrc ? (
            <div className="ios-card p-3 border border-white/5">
              <img
                src={imageSrc}
                alt="姿势卡"
                className="w-full max-h-[52vh] object-contain rounded-2xl bg-black/30"
                decoding="async"
              />
            </div>
          ) : (
            <div className="ios-card p-5 border border-white/5 min-h-[260px] flex flex-col items-center justify-center text-center">
              <ImageIcon className="text-gray-500 mb-3" size={40} />
              <div className="text-white font-semibold">点击下方按钮抽一张姿势卡</div>
            </div>
          )}

          <div className="flex-1" />
          <div className="space-y-3 mt-6">
            {imageSrc ? (
              <>
                <button
                  type="button"
                  onClick={complete}
                  className="w-full h-14 bg-white rounded-full text-black font-semibold text-lg shadow-lg ios-btn"
                >
                  完成，轮到{players[(turn + 1) % players.length]?.name}
                </button>
                <button
                  type="button"
                  onClick={draw}
                  className="w-full h-11 rounded-full bg-white/10 text-gray-200 text-sm font-semibold ios-btn flex items-center justify-center gap-1.5"
                >
                  <Shuffle size={15} />
                  换一张
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={draw}
                className="w-full h-14 bg-white rounded-full text-black font-semibold text-lg shadow-lg ios-btn flex items-center justify-center gap-2"
              >
                <Shuffle size={19} />
                抽一张姿势卡
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
