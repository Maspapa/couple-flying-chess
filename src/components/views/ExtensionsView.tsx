import { useRef, useState, type ChangeEvent } from 'react';
import { ChevronRight, Upload } from 'lucide-react';
import type { ThemeDraft } from '../../utils/extensionPack';
import { parseExtensionFile } from '../../utils/extensionPack';
import type { GamePlugin } from '../../plugins/types';

interface ExtensionsViewProps {
  plugins: GamePlugin[];
  themeCount: number;
  taskCount: number;
  onOpenPlugin: (pluginId: string) => void;
  onManageThemes: () => void;
  onImportThemes: (drafts: ThemeDraft[]) => number;
}

export function ExtensionsView({
  plugins,
  themeCount,
  taskCount,
  onOpenPlugin,
  onManageThemes,
  onImportThemes
}: ExtensionsViewProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const readyPlugins = plugins.filter(plugin => plugin.status === 'ready');
  const plannedPlugins = plugins.filter(plugin => plugin.status === 'planned');

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setNotice(null);
    try {
      const drafts = await parseExtensionFile(file);
      const count = onImportThemes(drafts);
      setNotice({ kind: 'ok', text: `已导入 ${count} 个主题，可以去「游戏」里选用` });
    } catch (error) {
      setNotice({ kind: 'error', text: error instanceof Error ? error.message : '导入失败' });
    }
  }

  function renderPlugin(plugin: GamePlugin) {
    const Icon = plugin.icon;
    const planned = plugin.status === 'planned';

    return (
      <button
        key={plugin.id}
        type="button"
        disabled={planned}
        onClick={() => onOpenPlugin(plugin.id)}
        className={`ios-card w-full p-4 border border-white/5 ios-btn flex items-start gap-3 text-left ${
          planned ? 'cursor-default opacity-55' : ''
        }`}
      >
        <div
          className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${plugin.accent} grid place-items-center shrink-0 shadow-lg`}
        >
          <Icon className="text-white" size={21} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="text-white font-semibold">{plugin.name}</div>
            <span className="shrink-0 rounded bg-white/10 px-2 py-0.5 text-[10px] text-gray-400">
              {planned ? '即将加入' : plugin.requiresThemes ? '需选题库' : '内置题库'}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1 leading-relaxed">{plugin.description}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {plugin.tags.map(tag => (
              <span key={tag} className="rounded bg-white/5 px-2 py-0.5 text-[10px] text-gray-500">
                {tag}
              </span>
            ))}
          </div>
        </div>
        {!planned && <ChevronRight className="text-gray-600 shrink-0 mt-1" size={20} />}
      </button>
    );
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-y-auto no-scrollbar pb-24">
      <p className="text-sm text-gray-400 mb-4">同一个题库，换种玩法。挑一个进入，或导入新的题库扩展。</p>

      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-white">游戏玩法</h2>
        <span className="text-[11px] text-gray-500">已上线 {readyPlugins.length} 个</span>
      </div>
      <div className="space-y-3">
        {readyPlugins.map(renderPlugin)}
      </div>

      {plannedPlugins.length > 0 && (
        <>
          <h2 className="text-sm font-semibold text-white mt-6 mb-3">后续玩法</h2>
          <div className="space-y-3">
            {plannedPlugins.map(renderPlugin)}
          </div>
        </>
      )}

      <div className="mt-6">
        <h2 className="text-sm font-semibold text-white mb-3">我的题库</h2>
        <div className="ios-card p-4 border border-white/5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-white font-semibold">题库扩展</div>
              <div className="text-xs text-gray-500 mt-1">
                {themeCount} 套主题 · {taskCount} 条任务
              </div>
            </div>
            <Upload className="text-gray-500 shrink-0" size={20} />
          </div>
          <p className="text-[11px] text-gray-500 mt-3 leading-relaxed">
            支持 JSON 扩展包和 QingLv .dat 配置；导入后在「游戏」里选择主题使用。
          </p>
          <p className="text-[11px] text-gray-600 mt-1">
            骰子、真心话、姿势卡和飞行棋棋盘的自定义内容在各自玩法设置页导入。
          </p>
          <div className="flex gap-2 mt-3">
            <button
              type="button"
              className="h-9 px-4 rounded-full bg-white text-black text-sm font-semibold ios-btn"
              onClick={() => fileInput.current?.click()}
            >
              导入扩展包
            </button>
            <button
              type="button"
              className="h-9 px-4 rounded-full bg-white/10 text-gray-200 text-sm font-semibold ios-btn"
              onClick={onManageThemes}
            >
              管理题库
            </button>
            <input
              ref={fileInput}
              type="file"
              accept=".json,.dat,.txt"
              className="hidden"
              onChange={handleFile}
            />
          </div>
          {notice && (
            <p className={`text-xs mt-3 ${notice.kind === 'error' ? 'text-red-400' : 'text-green-400'}`}>
              {notice.text}
            </p>
          )}
        </div>
      </div>

      <p className="text-[11px] text-gray-600 mt-5 leading-relaxed">
        玩法是本项目内置的扩展引擎，题库扩展包会保存在当前浏览器本地。
      </p>
    </div>
  );
}
