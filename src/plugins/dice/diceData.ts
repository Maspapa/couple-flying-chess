// 词库来源：https://github.com/Youlookfunny/couple-flying-chess
export interface DiceBodyLibrary {
  id: string;
  name: string;
  description: string;
  words: string[];
}

export const DICE_ACTION_NAME = '上骰子动作';

export const DICE_ACTIONS: string[] = [
  '按摩',
  '轻抚',
  '亲吻',
  '轻挠',
  '舔',
  '轻咬',
  '吸允',
  '吹'
];

export const DICE_BODY_LIBRARIES: DiceBodyLibrary[] = [
  {
    id: 'intimate',
    name: '亲密版下部位',
    description: '耳朵、肚脐、嘴唇等日常亲密部位',
    words: ['耳朵', '肚脐', '嘴唇', '脚', '鼻子', '手指', '手', '后背']
  },
  {
    id: 'spicy',
    name: '羞羞版下部位',
    description: '更进一步的部位词库',
    words: ['阴茎/阴道', '脖子', '乳房', '嘴唇', '屁股']
  }
];
