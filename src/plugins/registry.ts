import { lazy } from 'react';
import { Bomb, Dice5, Dices, ImageIcon, Layers3, MessageCircle, Sparkles } from 'lucide-react';
import type { GamePlugin } from './types';

const TaskCardsView = lazy(() =>
  import('./task-cards/TaskCardsView').then(module => ({ default: module.TaskCardsView }))
);
const TruthDareView = lazy(() =>
  import('./truth-dare/TruthDareView').then(module => ({ default: module.TruthDareView }))
);
const MineView = lazy(() =>
  import('./mine/MineView').then(module => ({ default: module.MineView }))
);
const DiceView = lazy(() =>
  import('./dice/DiceView').then(module => ({ default: module.DiceView }))
);
const PoseView = lazy(() =>
  import('./pose/PoseView').then(module => ({ default: module.PoseView }))
);
const FlyingChessView = lazy(() =>
  import('./flying-chess/FlyingChessView').then(module => ({ default: module.FlyingChessView }))
);
const SmallTalkView = lazy(() =>
  import('./small-talk/SmallTalkView').then(module => ({ default: module.SmallTalkView }))
);

export const GAME_PLUGINS: GamePlugin[] = [
  {
    id: 'flying-chess',
    name: '飞行棋',
    description: '经典主题棋与进阶大棋盘二合一，掷骰后逐格前进，落点后揭晓任务',
    icon: Dice5,
    accent: 'from-[#0A84FF] to-[#BF5AF2]',
    tags: ['经典 / 进阶', '逐格动画', '大棋盘'],
    requiresThemes: false,
    status: 'ready',
    component: FlyingChessView
  },
  {
    id: 'task-cards',
    name: '任务卡牌',
    description: '不用骰子，双方轮流从自己的主题包里抽任务卡',
    icon: Layers3,
    accent: 'from-[#FF9F0A] to-[#FF375F]',
    tags: ['抽卡', '双人轮流'],
    requiresThemes: true,
    status: 'ready',
    component: TaskCardsView
  },
  {
    id: 'truth-dare',
    name: '真心话大冒险',
    description: '轮到谁，谁选真心话或大冒险，从内置题库随机抽题',
    icon: Sparkles,
    accent: 'from-[#BF5AF2] to-[#FF375F]',
    tags: ['真心话', '大冒险', '内置题库'],
    requiresThemes: false,
    status: 'ready',
    component: TruthDareView
  },
  {
    id: 'small-talk',
    name: '随便聊聊',
    description: '随机抽一个话题，和 TA 从日常聊到心里话',
    icon: MessageCircle,
    accent: 'from-[#64D2FF] to-[#30D158]',
    tags: ['随机话题', '谈心', '含成人话题'],
    requiresThemes: false,
    status: 'ready',
    component: SmallTalkView
  },
  {
    id: 'mine',
    name: '扫雷模式',
    description: '翻开 6×6 方格执行任务，翻到炸弹由对方指定任务类型',
    icon: Bomb,
    accent: 'from-[#FF453A] to-[#FF9F0A]',
    tags: ['6×6 方格', '真心话', '炸弹'],
    requiresThemes: true,
    status: 'ready',
    component: MineView
  },
  {
    id: 'dice',
    name: '亲密骰子',
    description: '两枚骰子组合动作与部位，轮流出题',
    icon: Dices,
    accent: 'from-[#30D158] to-[#0A84FF]',
    tags: ['骰子', '动作 × 部位'],
    requiresThemes: false,
    status: 'ready',
    component: DiceView
  },
  {
    id: 'pose',
    name: '姿势卡',
    description: '轮流从 121 张姿势图片卡里抽取，抽到后一起完成',
    icon: ImageIcon,
    accent: 'from-[#FFD60A] to-[#FF375F]',
    tags: ['图卡', '121 张'],
    requiresThemes: false,
    status: 'ready',
    component: PoseView
  }
];
