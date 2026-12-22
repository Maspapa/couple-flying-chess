import { GamepadIcon, Layers, Puzzle } from 'lucide-react';
import type { AppView } from '../types';

interface BottomNavProps {
  activeView: AppView;
  onNavigate: (view: 'home' | 'extensions' | 'themes') => void;
}

const tabs = [
  { view: 'home', label: '游戏', icon: GamepadIcon },
  { view: 'extensions', label: '扩展', icon: Puzzle },
  { view: 'themes', label: '题库', icon: Layers }
] as const;

export function BottomNav({ activeView, onNavigate }: BottomNavProps) {
  return (
    <nav className="h-[84px] ios-glass border-t border-white/5 flex items-start justify-around pt-3 shrink-0 z-50">
      {tabs.map(tab => {
        const Icon = tab.icon;
        const active =
          tab.view === 'home'
            ? activeView === 'home' || activeView === 'game'
            : activeView === tab.view;

        return (
          <button
            key={tab.view}
            className={`group flex flex-col items-center gap-1 w-16 transition-opacity ${
              active ? 'opacity-100' : 'opacity-50'
            }`}
            onClick={() => onNavigate(tab.view)}
          >
            <Icon
              className={`transition-colors ${
                active ? 'text-white' : 'text-gray-400 group-hover:text-white'
              }`}
              size={26}
            />
            <span
              className={`text-[10px] font-medium transition-colors ${
                active ? 'text-white' : 'text-gray-400 group-hover:text-white'
              }`}
            >
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
