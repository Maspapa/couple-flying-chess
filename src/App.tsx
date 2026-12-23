import { Suspense, useState } from 'react';
import { Github } from 'lucide-react';
import { useGameState } from './hooks/useGameState';
import { TaskEventData } from './types';
import { HomeView } from './components/views/HomeView';
import { GameView } from './components/views/GameView';
import { ThemesView } from './components/views/ThemesView';
import { ExtensionsView } from './components/views/ExtensionsView';
import { GAME_PLUGINS } from './plugins/registry';
import type { FlyingChessLaunch } from './plugins/types';
import { ThemeSelectorModal } from './components/modals/ThemeSelectorModal';
import { TaskCardModal } from './components/modals/TaskCardModal';
import { WinModal } from './components/modals/WinModal';
import { BottomNav } from './components/BottomNav';
import { ThemeCreateModal } from './components/modals/ThemeCreateModal';
import { ThemeEditorModal } from './components/modals/ThemeEditorModal';
import { AiImportModal } from './components/modals/AiImportModal';

function App() {
  const {
    state,
    switchView,
    selectTheme,
    createTheme,
    updateThemeMeta,
    addThemeTask,
    removeThemeTask,
    importThemes,
    importThemeTasks,
    movePlayer,
    endTurn,
    setIsRolling,
    checkTile,
    resolveTask,
    resetGame
  } = useGameState();

  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [selectedPlayerId, setSelectedPlayerId] = useState<number>(0);
  const [taskData, setTaskData] = useState<TaskEventData | null>(null);
  const [winnerId, setWinnerId] = useState<number | null>(null);
  const [isCreateThemeModalOpen, setIsCreateThemeModalOpen] = useState(false);
  const [editingThemeId, setEditingThemeId] = useState<string | null>(null);
  const [aiImportThemeId, setAiImportThemeId] = useState<string | null>(null);
  const [activePluginId, setActivePluginId] = useState<string | null>(null);
  const [activePluginLaunch, setActivePluginLaunch] = useState<FlyingChessLaunch | null>(null);

  const activePlugin = GAME_PLUGINS.find(plugin => plugin.id === activePluginId) ?? null;
  const ActivePluginView = activePlugin?.component ?? null;
  const headerTitle = activePlugin?.name ?? (state.view === 'extensions' ? '玩法扩展' : '情侣飞行棋');
  const taskCount = state.themes.reduce((total, theme) => total + theme.tasks.length, 0);

  const handleSelectTheme = (playerId: number) => {
    setSelectedPlayerId(playerId);
    setIsThemeModalOpen(true);
  };

  const handleThemeSelect = (themeId: string) => {
    selectTheme(selectedPlayerId, themeId);
  };

  const selectedPlayer = state.players.find(p => p.id === selectedPlayerId) || state.players[0];
  const selectableThemes = state.themes.filter(
    t => t.audience === 'common' || t.audience === selectedPlayer.role
  );

  const handleStartGame = () => {
    const themesReady = state.players.every(player => {
      if (!player.themeId) return false;
      const theme = state.themes.find(item => item.id === player.themeId);
      if (!theme) return false;
      if (theme.audience !== 'common' && theme.audience !== player.role) return false;
      return theme.tasks.length > 0;
    });

    if (!themesReady) {
      alert('请先为双方选择任务包');
      return;
    }

    setActivePluginLaunch({ variant: 'classic', autoStart: true, returnTo: 'home' });
    setActivePluginId('flying-chess');
    switchView('extensions');
  };

  const handleTaskTrigger = (data: TaskEventData) => {
    setTaskData(data);
  };

  const handleTaskAccept = () => {
    if (!taskData) return;
    setTaskData(null);
    resolveTask(taskData, 'accept');
  };

  const handleTaskReject = () => {
    if (!taskData) return;
    setTaskData(null);
    resolveTask(taskData, 'reject');
  };

  const handleWin = (id: number) => {
    setWinnerId(id);
  };

  const handleNavigate = (view: 'home' | 'extensions' | 'themes') => {
    setActivePluginId(null);
    setActivePluginLaunch(null);
    switchView(view);
  };

  const handleOpenPlugin = (pluginId: string) => {
    const plugin = GAME_PLUGINS.find(item => item.id === pluginId);
    if (!plugin || plugin.status !== 'ready' || !plugin.component) return;
    setActivePluginLaunch(null);
    setActivePluginId(plugin.id);
    switchView('extensions');
  };

  const handleClosePlugin = () => {
    const returnHome = activePluginLaunch?.returnTo === 'home';
    setActivePluginId(null);
    setActivePluginLaunch(null);
    if (returnHome) switchView('home');
  };

  const handleBackFromGame = () => {
    if (confirm('离开游戏？进度不会保存')) {
      resetGame();
      switchView('home');
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex justify-center bg-black">
      <div className="fixed inset-0 z-0">
        <div className="w-full h-full bg-gradient-to-br from-gray-900 via-black to-gray-900 opacity-60" />
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />
      </div>

      <div className="relative z-10 w-full max-w-[430px] h-full flex flex-col bg-black/20">
        <header className="pt-12 pb-2 px-6 shrink-0 flex justify-between items-start">
          <div>
            <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1">
              Couple's Game
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight">{headerTitle}</h1>
          </div>
          <div className="flex flex-col items-end gap-2 mt-1">
            <a
              href="https://github.com/woniu9524/couple-flying-chess"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-white transition-colors"
              title="GitHub Repository"
            >
              <Github size={24} />
            </a>
            <a
              href="mailto:ikun@gmx.cn"
              className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
            >
              问题反馈：ikun@gmx.cn
            </a>
          </div>
        </header>

        <main className="flex-1 min-h-0 relative overflow-hidden">
          <div
            className={`absolute inset-0 flex flex-col px-6 pt-10 pb-10 transition-all duration-500 ease-in-out ${
              state.view === 'home'
                ? 'translate-x-0 opacity-100'
                : 'opacity-0 pointer-events-none -translate-x-full'
            }`}
          >
            <HomeView
              players={state.players}
              themes={state.themes}
              onSelectTheme={handleSelectTheme}
              onStartGame={handleStartGame}
              onOpenExtensions={() => handleNavigate('extensions')}
            />
          </div>

          <div
            className={`absolute inset-0 flex flex-col min-h-0 px-6 pt-4 transition-all duration-500 ease-in-out ${
              state.view === 'themes'
                ? 'translate-x-0 opacity-100'
                : 'opacity-0 pointer-events-none translate-x-full'
            }`}
          >
            <ThemesView
              themes={state.themes}
              onCreateTheme={() => setIsCreateThemeModalOpen(true)}
              onEditTheme={themeId => setEditingThemeId(themeId)}
              onImportThemes={importThemes}
            />
          </div>

          <div
            className={`absolute inset-0 flex flex-col min-h-0 px-6 pt-4 transition-all duration-500 ease-in-out ${
              state.view === 'extensions'
                ? 'translate-x-0 opacity-100'
                : 'opacity-0 pointer-events-none translate-x-full'
            }`}
          >
            {ActivePluginView ? (
              <Suspense
                fallback={<div className="flex-1 grid place-items-center text-sm text-gray-500">加载玩法…</div>}
              >
                <ActivePluginView
                  players={state.players}
                  themes={state.themes}
                  onSelectTheme={handleSelectTheme}
                  onBack={handleClosePlugin}
                  launch={activePluginLaunch ?? undefined}
                />
              </Suspense>
            ) : (
              <ExtensionsView
                plugins={GAME_PLUGINS}
                themeCount={state.themes.length}
                taskCount={taskCount}
                onOpenPlugin={handleOpenPlugin}
                onManageThemes={() => handleNavigate('themes')}
                onImportThemes={importThemes}
              />
            )}
          </div>
        </main>

        <BottomNav activeView={state.view} onNavigate={handleNavigate} />
      </div>

      <ThemeSelectorModal
        isOpen={isThemeModalOpen}
        themes={selectableThemes}
        selectedThemeId={selectedPlayer?.themeId || null}
        onSelect={handleThemeSelect}
        onClose={() => setIsThemeModalOpen(false)}
      />

      <TaskCardModal
        isOpen={!!taskData}
        taskData={taskData}
        onAccept={handleTaskAccept}
        onReject={handleTaskReject}
      />

      <WinModal
        isOpen={!!winnerId}
        winnerName={winnerId !== null ? state.players[winnerId].name : ''}
        onRestart={() => {
          resetGame();
          setWinnerId(null);
        }}
      />

      <ThemeCreateModal
        isOpen={isCreateThemeModalOpen}
        onClose={() => setIsCreateThemeModalOpen(false)}
        onCreate={input => {
          const id = createTheme(input);
          setIsCreateThemeModalOpen(false);
          if (id) setEditingThemeId(id);
        }}
      />

      <ThemeEditorModal
        isOpen={!!editingThemeId}
        theme={editingThemeId ? state.themes.find(t => t.id === editingThemeId) || null : null}
        onClose={() => {
          setEditingThemeId(null);
          setAiImportThemeId(null);
        }}
        onSaveMeta={(themeId, patch) => updateThemeMeta(themeId, patch)}
        onAddTask={(themeId, taskText) => addThemeTask(themeId, taskText)}
        onRemoveTask={(themeId, index) => removeThemeTask(themeId, index)}
        onOpenAiImport={themeId => setAiImportThemeId(themeId)}
      />

      <AiImportModal
        isOpen={!!aiImportThemeId}
        themeName={aiImportThemeId ? state.themes.find(t => t.id === aiImportThemeId)?.name || '' : ''}
        onClose={() => setAiImportThemeId(null)}
        onImport={(tasks, mode) => {
          if (!aiImportThemeId) return;
          importThemeTasks(aiImportThemeId, tasks, mode);
        }}
      />

      {state.view === 'game' && (
        <GameView
          players={state.players}
          boardMap={state.boardMap}
          pathCoords={state.pathCoords}
          currentTurn={state.turn}
          isRolling={state.isRolling}
          onMove={movePlayer}
          onCheckTile={checkTile}
          onEndTurn={endTurn}
          onSetRolling={setIsRolling}
          onWin={handleWin}
          onTaskTrigger={handleTaskTrigger}
          onBack={handleBackFromGame}
        />
      )}
    </div>
  );
}

export default App;
