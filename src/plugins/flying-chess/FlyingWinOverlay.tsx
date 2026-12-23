import { RotateCcw, Trophy } from 'lucide-react';

interface FlyingWinOverlayProps {
  winnerName: string;
  finishReward?: string;
  onRestart: () => void;
  onSetup: () => void;
}

export function FlyingWinOverlay({
  winnerName,
  finishReward,
  onRestart,
  onSetup
}: FlyingWinOverlayProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-6" data-testid="flying-win">
      <div className="absolute inset-0 bg-black/85 backdrop-blur-xl" />
      <div className="flying-win-panel relative w-full max-w-sm rounded-[32px] border border-white/10 bg-[#1C1C1E] p-7 text-center shadow-2xl">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#FFD60A]/10 text-[#FFD60A] shadow-[0_0_40px_rgba(255,214,10,0.15)]">
          <Trophy size={38} />
        </div>
        <p className="mt-5 text-xs font-semibold tracking-[0.25em] text-gray-500">本局结束</p>
        <h3 className="mt-2 text-3xl font-bold text-white">{winnerName}</h3>
        <p className="mt-2 text-sm text-gray-400">今晚的飞行棋赢家</p>
        {finishReward && (
          <p className="mt-4 rounded-2xl border border-white/5 bg-white/5 p-3 text-xs leading-relaxed text-gray-400">
            {finishReward}
          </p>
        )}
        <div className="mt-7 flex gap-3">
          <button
            type="button"
            onClick={onSetup}
            className="flex h-12 flex-1 items-center justify-center gap-1.5 rounded-full bg-white/10 px-4 text-sm font-semibold text-gray-200 ios-btn"
          >
            <RotateCcw size={15} />
            重新设置
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="h-12 flex-1 rounded-full bg-white px-4 text-base font-semibold text-black shadow-lg ios-btn"
          >
            再来一局
          </button>
        </div>
      </div>
    </div>
  );
}
