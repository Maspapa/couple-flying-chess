import { useEffect, useState } from 'react';
import { HandshakeIcon, Heart, Lock, Sparkles } from 'lucide-react';

export interface FlyingTaskSheetProps {
  mode: 'classic' | 'advanced';
  title: string;
  subtitle: string;
  task: string;
  executorName: string;
  accentClassName?: string;
  iconName?: string;
  effectText?: string;
  allowReroll?: boolean;
  changed?: boolean;
  rejectLabel?: string;
  onAccept: () => void;
  onReject?: () => void;
  onReroll?: () => void;
}

function TaskIcon({ name }: { name?: string }) {
  switch (name) {
    case 'favorite':
      return <Heart size={36} fill="currentColor" />;
    case 'lock':
      return <Lock size={36} />;
    case 'handshake':
      return <HandshakeIcon size={36} />;
    default:
      return <Sparkles size={36} />;
  }
}

export function FlyingTaskSheet({
  mode,
  title,
  subtitle,
  task,
  executorName,
  accentClassName = 'text-[#FF375F]',
  iconName,
  effectText,
  allowReroll = false,
  changed = false,
  rejectLabel,
  onAccept,
  onReject,
  onReroll
}: FlyingTaskSheetProps) {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    setRevealed(false);
  }, [task, title, subtitle]);

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center px-6"
      data-testid="flying-task-sheet"
      data-revealed={revealed}
    >
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md" />

      <div className="flying-card-pop relative h-[440px] max-h-[80vh] w-full max-w-sm perspective-1000">
        <div className={`flip-card-inner ${revealed ? 'flipped' : ''}`}>
          <button
            type="button"
            onClick={() => setRevealed(true)}
            data-testid="flying-task-back"
            tabIndex={revealed ? -1 : 0}
            aria-hidden={revealed}
            aria-label="翻开任务卡"
            className="flip-card-front flex cursor-pointer flex-col items-center justify-center border border-white/10 p-7 text-center shadow-2xl ios-btn"
            style={{ backgroundColor: '#1C1C1E' }}
          >
            <div className="mb-6 grid h-20 w-20 place-items-center rounded-full border border-white/10 bg-white/[0.04] shadow-inner">
              <span className={accentClassName}>
                <TaskIcon name={iconName} />
              </span>
            </div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gray-500">任务卡</div>
            <h3 className="mt-2 text-2xl font-bold text-white">{title}</h3>
            <p className="mt-2 max-w-[250px] text-xs leading-relaxed text-gray-500">{subtitle}</p>
            <p className="mt-9 text-sm font-medium text-gray-400">轻触翻开卡面</p>
            <span className="mt-4 h-[2px] w-12 rounded-full bg-white/15" />
          </button>

          <div
            data-testid="flying-task-front"
            aria-hidden={!revealed}
            className="flip-card-back flex flex-col border border-white/10 p-6 shadow-2xl"
            style={{ backgroundColor: '#1C1C1E', alignItems: 'stretch', justifyContent: 'flex-start' }}
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="rounded-full bg-white/5 px-2.5 py-1 font-semibold text-gray-300">
                {mode === 'classic' ? '经典任务' : '进阶任务'}
              </span>
              <span className="min-w-0 truncate text-gray-500">{subtitle}</span>
            </div>

            <h3 className="mt-3 text-xl font-bold text-white">{title}</h3>
            <div className="mt-2 text-xs text-gray-400">
              由 <span className="font-semibold text-white">{executorName}</span> 执行
            </div>
            {effectText && (
              <div className="mt-2 self-start rounded-full bg-white/5 px-2.5 py-1 text-[11px] text-gray-400">
                {effectText}
              </div>
            )}

            <div className="my-4 min-h-0 flex-1 overflow-y-auto rounded-2xl border border-white/5 bg-[#2C2C2E] p-4">
              <p className="text-center text-lg font-medium leading-relaxed text-white">{task}</p>
            </div>

            <div className="mt-auto flex gap-3">
              {mode === 'classic' && onReject && (
                <button
                  type="button"
                  onClick={onReject}
                  className="h-12 flex-1 rounded-full bg-white/10 px-3 text-xs font-semibold text-[#FF6961] ios-btn"
                >
                  {rejectLabel || '拒绝'}
                </button>
              )}

              {mode === 'advanced' && allowReroll && !changed && onReroll && (
                <button
                  type="button"
                  onClick={onReroll}
                  className="h-12 flex-1 rounded-full bg-white/10 px-3 text-sm font-semibold text-gray-200 ios-btn"
                >
                  换一个
                </button>
              )}

              <button
                type="button"
                onClick={onAccept}
                className="h-12 flex-1 rounded-full bg-white px-3 text-base font-semibold text-black shadow-lg ios-btn"
              >
                {mode === 'classic' ? '完成任务' : '完成'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
