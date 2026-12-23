import { DICE_ACTIONS, DICE_ACTION_NAME, DICE_BODY_LIBRARIES } from '../plugins/dice/diceData';
import { BOARD_PRESETS } from '../data/boardPresets';
import { POSE_IMAGES } from '../plugins/pose/poseImages';
import { TRUTH_DARE_LIBRARIES } from '../plugins/truth-dare/libraries';
import { EXTRA_TRUTH_DARE_PACKS } from './extraTruthDare';
import type {
  BoardPack,
  ContentPack,
  DiceActionPack,
  DiceBodyPack,
  PosePack,
  TruthDarePack
} from './types';

export const DEFAULT_TRUTH_DARE_PACKS: TruthDarePack[] = [
  ...TRUTH_DARE_LIBRARIES.map((library): TruthDarePack => ({
    id: `truth-${library.id}`,
    kind: 'truth-dare',
    name: library.name,
    description: library.description,
    builtIn: true,
    truth: [...library.truth],
    dare: [...library.dare]
  })),
  ...EXTRA_TRUTH_DARE_PACKS
];

export const DEFAULT_DICE_ACTION_PACKS: DiceActionPack[] = [
  {
    id: 'dice-action-default',
    kind: 'dice-action',
    name: DICE_ACTION_NAME,
    description: '内置动作词库',
    builtIn: true,
    words: [...DICE_ACTIONS]
  }
];

export const DEFAULT_DICE_BODY_PACKS: DiceBodyPack[] = DICE_BODY_LIBRARIES.map(library => ({
  id: `dice-body-${library.id}`,
  kind: 'dice-body',
  name: library.name,
  description: library.description,
  builtIn: true,
  words: [...library.words]
}));

export const DEFAULT_POSE_PACK: PosePack = {
  id: 'pose-builtin',
  kind: 'pose',
  name: '内置姿势卡',
  description: '内置 121 张姿势图片',
  builtIn: true,
  images: POSE_IMAGES.map(src => ({ src }))
};

export const DEFAULT_BOARD_PACKS: BoardPack[] = BOARD_PRESETS;

export const DEFAULT_CONTENT_PACKS: ContentPack[] = [
  ...DEFAULT_TRUTH_DARE_PACKS,
  ...DEFAULT_DICE_ACTION_PACKS,
  ...DEFAULT_DICE_BODY_PACKS,
  DEFAULT_POSE_PACK,
  ...DEFAULT_BOARD_PACKS
];
