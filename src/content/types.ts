export type ContentPackKind = 'truth-dare' | 'dice-action' | 'dice-body' | 'pose' | 'board';

export type TaskAudience = 'both' | 'male' | 'female';

export interface BaseContentPack {
  id: string;
  kind: ContentPackKind;
  name: string;
  description: string;
  builtIn?: boolean;
}

export interface TruthDarePack extends BaseContentPack {
  kind: 'truth-dare';
  truth: string[];
  dare: string[];
}

export interface DiceActionPack extends BaseContentPack {
  kind: 'dice-action';
  words: string[];
}

export interface DiceBodyPack extends BaseContentPack {
  kind: 'dice-body';
  words: string[];
}

export interface PoseImage {
  src?: string;
  mediaId?: string;
  caption?: string;
}

export interface PosePack extends BaseContentPack {
  kind: 'pose';
  images: PoseImage[];
}

export interface BoardEffect {
  type: 'move' | 'backToStart' | 'skip' | 'again' | 'swap';
  value?: number;
}

export interface BoardTask {
  text: string;
  audience?: TaskAudience;
  effect?: BoardEffect;
}

export interface BoardCell {
  type: string;
  text?: string;
  effect?: BoardEffect;
  finish?: boolean;
}

export interface SceneCardPool {
  name: string;
  cards: string[];
}

export interface BoardPresetRules {
  receiver?: 'lander' | 'male' | 'female';
  rerollOncePerCell?: boolean;
  finishReward?: string;
}

export interface BoardPack extends BaseContentPack {
  kind: 'board';
  boardSize: number;
  cells: BoardCell[];
  pools: Record<string, BoardTask[]>;
  sceneCardPools?: SceneCardPool[];
  rules?: BoardPresetRules;
}

export type ContentPack =
  | TruthDarePack
  | DiceActionPack
  | DiceBodyPack
  | PosePack
  | BoardPack;

export type ContentPackDraft =
  | Omit<TruthDarePack, 'id' | 'builtIn'>
  | Omit<DiceActionPack, 'id' | 'builtIn'>
  | Omit<DiceBodyPack, 'id' | 'builtIn'>
  | Omit<PosePack, 'id' | 'builtIn'>
  | Omit<BoardPack, 'id' | 'builtIn'>;
