import { useRef, useState, type ChangeEvent } from 'react';
import { Theme } from '../../types';
import { buildExtensionPack, parseExtensionFile, type ThemeDraft } from '../../utils/extensionPack';

interface ThemesViewProps {
  themes: Theme[];
  onCreateTheme: () => void;
  onEditTheme: (themeId: string) => void;
  onImportThemes: (drafts: ThemeDraft[]) => number;
}

const audienceLabel: Record<Theme['audience'], string> = {
  common: '通用',
  male: '仅男方',
  female: '仅女方'
};

export function ThemesView({ themes, onCreateTheme, onEditTheme, onImportThemes }: ThemesViewProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setNotice(null);
    try {
      const drafts = await parseExtensionFile(file);
      const count = onImportThemes(drafts);
      setNotice({ kind: 'ok', text: `已导入 ${count} 个主题：${drafts.map(d => d.name).join('、')}` });
    } catch (error) {
      setNotice({ kind: 'error', text: error instanceof Error ? error.message : '导入失败' });
    }
  }

  function handleExport() {
    const blob = new Blob([buildExtensionPack(themes)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `couple-ludo-themes-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-y-auto no-scrollbar pb-24">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-white">任务主题库</h2>
        <button
          className="h-9 px-4 rounded-full bg-white text-black text-sm font-semibold ios-btn"
          onClick={onCreateTheme}
        >
          新建主题
        </button>
      </div>

      <div className="flex gap-2 mb-2">
        <button
          type="button"
          className="h-9 px-4 rounded-full bg-white/10 text-gray-200 text-sm font-semibold ios-btn"
          onClick={() => fileInput.current?.click()}
        >
          导入扩展
        </button>
        <button
          type="button"
          className="h-9 px-4 rounded-full bg-white/10 text-gray-200 text-sm font-semibold ios-btn"
          onClick={handleExport}
        >
          导出主题
        </button>
        <input
          ref={fileInput}
          type="file"
          accept=".json,.dat,.txt"
          className="hidden"
          onChange={handleFile}
        />
      </div>
      <p className="text-[11px] text-gray-500 mb-3">支持 JSON 扩展包和 QingLv .dat 配置；同名主题会被更新。</p>

      {notice && (
        <p className={`text-xs mb-3 ${notice.kind === 'error' ? 'text-red-400' : 'text-green-400'}`}>{notice.text}</p>
      )}

      <div className="space-y-3">
        {themes.map(theme => (
          <div
            key={theme.id}
            className="ios-card p-4 border border-white/5 ios-btn cursor-pointer"
            onClick={() => onEditTheme(theme.id)}
          >
            <div className="flex justify-between items-start">
              <div>
                <div className="text-white font-semibold">{theme.name}</div>
                <div className="text-xs text-gray-500 mt-1">{theme.desc}</div>
                <div className="mt-2 inline-flex items-center gap-2">
                  <div className="bg-white/10 px-2 py-1 rounded text-[10px] text-gray-300">
                    {audienceLabel[theme.audience]}
                  </div>
                </div>
              </div>
              <div className="bg-white/10 px-2 py-1 rounded text-[10px] text-gray-300">
                {theme.tasks.length}卡
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
