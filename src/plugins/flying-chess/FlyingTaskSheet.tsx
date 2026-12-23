import { Sparkles } from 'lucide-react';

export interface FlyingTaskSheetProps {
  mode: 'classic' | 'advanced';
  title: string;
  subtitle: string;
  task: string;
  executorName: string;
  accentClassName?: string;
  effectText?: string;
  allowReroll?: boolean;
  changed?: boolean;
  rejectLabel?: string;
  onAccept: () => void;
  onReject?: () => void;
  onReroll?: () => void;
}

export function FlyingTaskSheet({
  mode,
  title,
  subtitle,
  task,
  executorName,
  accentClassName = 'text-[#FF375F]',
  effectText,
  allowReroll = false,
  changed = false,
  rejectLabel,
  onAccept,
  onReject,
  onReroll
}: FlyingTaskSheetProps) {
  return (
    <div className="fixed inset-0 z-[90]" data-testid="flying-task-sheet">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-md" />
      <div className="flying-sheet-panel absolute bottom-0 left-1/2 w-full max-w-[430px] -translate-x-1/2 rounded-t-[32px] border border-white/10 bg-[#1C1C1E] p-6 shadow-2xl">
        <div className="mx-auto mb-5 h-1 w-12 rounded-full bg-gray-600" />
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span className={`inline-flex items-center gap-1 font-semibold ${accentClassName}`}>
            <Sparkles size={13} />
            {mode === 'classic' ? '经典任务' : '进阶任务'}
          </span>
          <span>{subtitle}</span>
        </div>
        <h3 className="mt-2 text-xl font-bold text-white">{title}</h3>

        <div className="mt-4 max-h-[36vh] overflow-y-auto rounded-2xl border border-white/5 bg-[#2C2C2E] p-5">
          <p className="text-center text-lg font-medium leading-relaxed text-white">{task}</p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-gray-500">
          <span>
            由 <span className="font-semibold text-white">{executorName}</span> 执行
          </span>
          {effectText && (
            <span className="rounded-full bg-white/5 px-2 py-1 text-gray-400">{effectText}</span>
          )}
        </div>

        <div className="mt-6 flex gap-3">
          {mode === 'classic' && onReject && (
            <button
              type="button"
              onClick={onReject}
              className="h-14 flex-1 rounded-full bg-white/10 px-4 text-sm font-semibold text-[#FF6961] ios-btn"
            >
              {rejectLabel || '拒绝'}
            </button>
          )}

          {mode === 'advanced' && allowReroll && !changed && onReroll && (
            <button
              type="button"
              onClick={onReroll}
              className="h-14 flex-1 rounded-full bg-white/10 px-4 text-sm font-semibold text-gray-200 ios-btn"
            >
              换一个
            </button>
          )}

          <button
            type="button"
            onClick={onAccept}
            className="h-14 flex-1 rounded-full bg-white px-4 text-lg font-semibold text-black shadow-lg ios-btn"
          >
            {mode === 'classic' ? '完成任务' : '完成'}
          </button>
        </div>
      </div>
    </div>
  );
}
