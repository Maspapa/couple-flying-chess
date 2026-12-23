import type { ComponentType, LazyExoticComponent } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { Player, Theme } from '../types';

export type FlyingChessVariant = 'classic' | 'advanced';

export interface FlyingChessLaunch {
  variant: FlyingChessVariant;
  autoStart?: boolean;
  returnTo?: 'home' | 'extensions';
}

export interface PluginProps {
  players: Player[];
  themes: Theme[];
  onSelectTheme: (playerId: number) => void;
  onBack: () => void;
  launch?: FlyingChessLaunch;
}

export type PluginComponent =
  | ComponentType<PluginProps>
  | LazyExoticComponent<ComponentType<PluginProps>>;

export interface GamePlugin {
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
  accent: string;
  tags: string[];
  requiresThemes: boolean;
  status: 'ready' | 'planned';
  component?: PluginComponent;
}
