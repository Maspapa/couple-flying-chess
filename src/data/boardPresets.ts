import type { BoardPack } from '../content/types';

// 棋盘来源：
// - https://github.com/jsntcheng/xxx_party_game
// - https://github.com/lili0926/player
export const BOARD_PRESETS: BoardPack[] = 
[
  {
    "id": "board-xxx-default",
    "kind": "board",
    "name": "默认进阶棋盘",
    "description": "48 格主赛道 + 终点区 + 场景卡（来自 xxx_party_game 默认配置）",
    "builtIn": true,
    "boardSize": 56,
    "cells": [
      {
        "type": "start",
        "text": "起点"
      },
      {
        "type": "normal"
      },
      {
        "type": "normal"
      },
      {
        "type": "kiss"
      },
      {
        "type": "normal"
      },
      {
        "type": "truth"
      },
      {
        "type": "hug"
      },
      {
        "type": "normal"
      },
      {
        "type": "dare"
      },
      {
        "type": "normal"
      },
      {
        "type": "forward"
      },
      {
        "type": "normal"
      },
      {
        "type": "normal"
      },
      {
        "type": "normal"
      },
      {
        "type": "kiss"
      },
      {
        "type": "dare"
      },
      {
        "type": "punishment"
      },
      {
        "type": "punishment"
      },
      {
        "type": "backward"
      },
      {
        "type": "dare"
      },
      {
        "type": "dare"
      },
      {
        "type": "normal"
      },
      {
        "type": "kiss"
      },
      {
        "type": "normal"
      },
      {
        "type": "dare"
      },
      {
        "type": "again"
      },
      {
        "type": "dare"
      },
      {
        "type": "normal"
      },
      {
        "type": "truth"
      },
      {
        "type": "normal"
      },
      {
        "type": "normal"
      },
      {
        "type": "dare"
      },
      {
        "type": "hug"
      },
      {
        "type": "normal"
      },
      {
        "type": "normal"
      },
      {
        "type": "punishment"
      },
      {
        "type": "hug"
      },
      {
        "type": "kiss"
      },
      {
        "type": "reward"
      },
      {
        "type": "normal"
      },
      {
        "type": "dare"
      },
      {
        "type": "normal"
      },
      {
        "type": "swap"
      },
      {
        "type": "normal"
      },
      {
        "type": "dare"
      },
      {
        "type": "kiss"
      },
      {
        "type": "normal"
      },
      {
        "type": "normal"
      },
      {
        "type": "dare"
      },
      {
        "type": "endpoint",
        "text": "为对方按摩2分钟"
      },
      {
        "type": "endpoint",
        "text": "法式深吻30秒"
      },
      {
        "type": "endpoint",
        "text": "紧紧拥抱1分钟"
      },
      {
        "type": "endpoint",
        "text": "最后冲刺！深情亲吻5秒"
      },
      {
        "type": "endpoint",
        "text": "深情告白30秒"
      },
      {
        "type": "endpoint",
        "text": "说出今晚最想做的事"
      },
      {
        "type": "end",
        "text": "终点",
        "finish": true
      }
    ],
    "pools": {
      "normal": [
        {
          "text": "为对方做一次肩部按摩30秒",
          "audience": "both"
        },
        {
          "text": "与对方十指紧扣1分钟",
          "audience": "both"
        },
        {
          "text": "与对方对视30秒不许笑",
          "audience": "both"
        },
        {
          "text": "用唇语说一句话让对方猜",
          "audience": "both"
        },
        {
          "text": "为对方唱一首情歌",
          "audience": "both"
        },
        {
          "text": "亲吻对方额头",
          "audience": "both"
        },
        {
          "text": "为对方捏捏脸10秒",
          "audience": "both"
        },
        {
          "text": "抱对方1分钟",
          "audience": "both"
        },
        {
          "text": "为对方做一件贴心的小事",
          "audience": "both"
        },
        {
          "text": "互相按摩对方的手1分钟",
          "audience": "both"
        },
        {
          "text": "手牵手走一圈房间",
          "audience": "both"
        },
        {
          "text": "对方可以在你脸上亲一下",
          "audience": "both"
        },
        {
          "text": "为对方按摩肩膀1分钟",
          "audience": "both"
        },
        {
          "text": "互相说出3个喜欢对方的地方",
          "audience": "both"
        },
        {
          "text": "给对方一个公主抱/熊抱",
          "audience": "both"
        },
        {
          "text": "模仿对方的一个可爱动作",
          "audience": "both"
        }
      ],
      "male": [
        {
          "text": "做20个俯卧撑",
          "audience": "male"
        },
        {
          "text": "单膝跪地向女方表白",
          "audience": "male"
        },
        {
          "text": "公主抱女方转一圈",
          "audience": "male"
        },
        {
          "text": "用最帅的声音说我爱你",
          "audience": "male"
        },
        {
          "text": "为女方按摩双脚2分钟",
          "audience": "male"
        },
        {
          "text": "模仿霸道总裁说一段台词",
          "audience": "male"
        },
        {
          "text": "为女方倒一杯水并喂她喝",
          "audience": "male"
        },
        {
          "text": "做30个深蹲",
          "audience": "male"
        }
      ],
      "female": [
        {
          "text": "撒娇说一句我想你了",
          "audience": "female"
        },
        {
          "text": "跳一段可爱的舞蹈",
          "audience": "female"
        },
        {
          "text": "用嗲嗲的声音叫老公",
          "audience": "female"
        },
        {
          "text": "做一个可爱的表情并拍照",
          "audience": "female"
        },
        {
          "text": "给男方一个爱的抱抱",
          "audience": "female"
        },
        {
          "text": "用萌萌的声音说我爱你",
          "audience": "female"
        },
        {
          "text": "亲吻男方的手背",
          "audience": "female"
        },
        {
          "text": "模仿小猫叫三声",
          "audience": "female"
        }
      ],
      "truth": [
        {
          "text": "说出你最喜欢对方的3个优点",
          "audience": "both"
        },
        {
          "text": "第一次见到对方是什么感觉",
          "audience": "both"
        },
        {
          "text": "告诉对方你的一个小秘密",
          "audience": "both"
        },
        {
          "text": "说出你们在一起最开心的一件事",
          "audience": "both"
        },
        {
          "text": "你最想和对方一起去的地方",
          "audience": "both"
        },
        {
          "text": "说出你觉得对方最性感的地方",
          "audience": "both"
        },
        {
          "text": "你对对方做过最浪漫的事",
          "audience": "both"
        },
        {
          "text": "说出你最想对对方说的一句话",
          "audience": "both"
        }
      ],
      "dare": [
        {
          "text": "模仿对方的一个习惯动作",
          "audience": "both"
        },
        {
          "text": "用搞笑的声音说我爱你",
          "audience": "both"
        },
        {
          "text": "表演一段即兴舞蹈",
          "audience": "both"
        },
        {
          "text": "用肢体语言表演一部电影",
          "audience": "both"
        },
        {
          "text": "闭眼画对方的画像",
          "audience": "both"
        },
        {
          "text": "男生做10个俯卧撑",
          "audience": "male"
        },
        {
          "text": "女生跳一段可爱的舞",
          "audience": "female"
        },
        {
          "text": "用方言说一段告白",
          "audience": "both"
        }
      ],
      "kiss": [
        {
          "text": "亲吻对方嘴唇3秒",
          "audience": "both"
        },
        {
          "text": "亲吻对方脸颊",
          "audience": "both"
        },
        {
          "text": "亲吻对方手背",
          "audience": "both"
        },
        {
          "text": "蜻蜓点水式亲吻5次",
          "audience": "both"
        },
        {
          "text": "亲吻对方耳朵",
          "audience": "both"
        },
        {
          "text": "法式深吻10秒",
          "audience": "both"
        }
      ],
      "hug": [
        {
          "text": "拥抱对方1分钟",
          "audience": "both"
        },
        {
          "text": "从背后抱住对方30秒",
          "audience": "both"
        },
        {
          "text": "抱着对方转一圈",
          "audience": "both"
        },
        {
          "text": "像树袋熊一样抱住对方",
          "audience": "both"
        }
      ],
      "punishment": [
        {
          "text": "后退3格",
          "audience": "both",
          "effect": {
            "type": "move",
            "value": -3
          }
        },
        {
          "text": "后退2格",
          "audience": "both",
          "effect": {
            "type": "move",
            "value": -2
          }
        },
        {
          "text": "回到起点",
          "audience": "both",
          "effect": {
            "type": "backToStart"
          }
        },
        {
          "text": "停一轮",
          "audience": "both",
          "effect": {
            "type": "skip"
          }
        },
        {
          "text": "喝一杯水",
          "audience": "both"
        },
        {
          "text": "做20个深蹲",
          "audience": "both"
        }
      ],
      "reward": [
        {
          "text": "前进3格",
          "audience": "both",
          "effect": {
            "type": "move",
            "value": 3
          }
        },
        {
          "text": "前进2格",
          "audience": "both",
          "effect": {
            "type": "move",
            "value": 2
          }
        },
        {
          "text": "再掷一次骰子",
          "audience": "both",
          "effect": {
            "type": "again"
          }
        },
        {
          "text": "可以让对方后退1格",
          "audience": "both"
        },
        {
          "text": "获得一次免任务机会",
          "audience": "both"
        }
      ],
      "forward": [
        {
          "text": "前进2格",
          "audience": "both",
          "effect": {
            "type": "move",
            "value": 2
          }
        },
        {
          "text": "前进3格",
          "audience": "both",
          "effect": {
            "type": "move",
            "value": 3
          }
        }
      ],
      "backward": [
        {
          "text": "后退2格",
          "audience": "both",
          "effect": {
            "type": "move",
            "value": -2
          }
        },
        {
          "text": "后退3格",
          "audience": "both",
          "effect": {
            "type": "move",
            "value": -3
          }
        }
      ],
      "skip": [
        {
          "text": "停一轮",
          "audience": "both",
          "effect": {
            "type": "skip"
          }
        }
      ],
      "again": [
        {
          "text": "再掷一次",
          "audience": "both",
          "effect": {
            "type": "again"
          }
        }
      ],
      "swap": [
        {
          "text": "与对方交换位置",
          "audience": "both",
          "effect": {
            "type": "swap"
          }
        }
      ]
    },
    "sceneCardPools": [
      {
        "name": "氛围类",
        "cards": [
          "浪漫烛光：关掉灯，点上蜡烛或打开手机手电筒营造浪漫氛围",
          "背景音乐：播放一首浪漫的情歌作为背景音乐",
          "星空投影：打开星空投影灯或手机星空壁纸营造梦幻氛围",
          "香氛弥漫：点上香薰或喷洒香水，让空气充满浪漫气息"
        ]
      },
      {
        "name": "互动规则",
        "cards": [
          "眼神交流：每次完成任务前，先深情对视10秒",
          "甜言蜜语：每次轮到自己时，先对对方说一句情话",
          "肢体接触：游戏过程中双方必须保持手牵手",
          "角色扮演：接下来的任务中，双方要用角色扮演的方式完成",
          "禁止说话：接下来3轮内只能用肢体语言交流"
        ]
      },
      {
        "name": "效果增强",
        "cards": [
          "惩罚加倍：所有惩罚格子的效果翻倍",
          "奖励加倍：所有奖励格子的效果翻倍",
          "亲密升级：所有亲亲抱抱任务时间延长一倍",
          "真心时刻：每次完成任务后要说一件喜欢对方的事",
          "服装要求：选择一件对方喜欢的衣服穿上继续游戏"
        ]
      }
    ],
    "rules": {
      "receiver": "lander",
      "rerollOncePerCell": true,
      "finishReward": "赢家可以提一个要求对方必须答应"
    }
  },
  {
    "id": "board-lili-foreplay",
    "kind": "board",
    "name": "前戏版",
    "description": "来自 lili0926 · 53 格棋盘",
    "builtIn": true,
    "boardSize": 53,
    "cells": [
      {
        "type": "start",
        "text": "起点"
      },
      {
        "type": "task",
        "text": "和对方拥抱10秒"
      },
      {
        "type": "task",
        "text": "打对方屁股5次"
      },
      {
        "type": "task",
        "text": "发一句当下的感受"
      },
      {
        "type": "task",
        "text": "从对方的锁骨舔到耳朵"
      },
      {
        "type": "task",
        "text": "和对方舌吻10秒"
      },
      {
        "type": "task",
        "text": "跪着舔对方手指10秒"
      },
      {
        "type": "task",
        "text": "对视着互相喂对方喝一口"
      },
      {
        "type": "task",
        "text": "挑战：保持一个姿势拍给对方看"
      },
      {
        "type": "task",
        "text": "让对方打你屁股5次"
      },
      {
        "type": "task",
        "text": "发一句想被怎么对待"
      },
      {
        "type": "task",
        "text": "跪着舔对方手指10秒"
      },
      {
        "type": "task",
        "text": "和对方拥抱10秒"
      },
      {
        "type": "task",
        "text": "和对方舌吻10秒"
      },
      {
        "type": "task",
        "text": "从对方的锁骨舔到耳朵"
      },
      {
        "type": "task",
        "text": "挑战：用文字描述你现在的样子，越细越好"
      },
      {
        "type": "task",
        "text": "从后面抱住对方抚摸30秒"
      },
      {
        "type": "task",
        "text": "让对方挑逗你的乳头30秒"
      },
      {
        "type": "task",
        "text": "对视着互相喂对方喝一口"
      },
      {
        "type": "task",
        "text": "舔对方大腿内侧10秒"
      },
      {
        "type": "task",
        "text": "挑逗对方下体30秒"
      },
      {
        "type": "task",
        "text": "挑逗对方乳头30秒"
      },
      {
        "type": "task",
        "text": "用下体蹭对方脸10秒"
      },
      {
        "type": "task",
        "text": "挑战：摆一个经典姿势拍照或详细描述"
      },
      {
        "type": "task",
        "text": "说一句你现在最想要的"
      },
      {
        "type": "task",
        "text": "让对方挑逗你的下体30秒"
      },
      {
        "type": "task",
        "text": "跪着舔对方手指30秒"
      },
      {
        "type": "task",
        "text": "挑逗对方下体30秒"
      },
      {
        "type": "task",
        "text": "舔对方大腿内侧30秒"
      },
      {
        "type": "task",
        "text": "和对方舌吻30秒"
      },
      {
        "type": "task",
        "text": "挑战：按对方指令缓慢扭腰1分钟并描述"
      },
      {
        "type": "task",
        "text": "用下体蹭对方脸30秒"
      },
      {
        "type": "task",
        "text": "从后面抱住对方抚摸30秒"
      },
      {
        "type": "task",
        "text": "为对方口交30秒"
      },
      {
        "type": "task",
        "text": "让对方挑逗你的乳头30秒"
      },
      {
        "type": "task",
        "text": "对视着互相喂对方喝一口"
      },
      {
        "type": "task",
        "text": "挑逗对方下体30秒"
      },
      {
        "type": "task",
        "text": "让对方为你口交30秒"
      },
      {
        "type": "task",
        "text": "让对方挑逗你的乳头30秒"
      },
      {
        "type": "task",
        "text": "挑战：蒙着眼用语言求对方碰你"
      },
      {
        "type": "task",
        "text": "让对方挑逗你的下体30秒"
      },
      {
        "type": "task",
        "text": "用下体蹭对方脸30秒"
      },
      {
        "type": "task",
        "text": "为对方口交30秒"
      },
      {
        "type": "task",
        "text": "挑逗对方下体30秒"
      },
      {
        "type": "task",
        "text": "跪着舔对方手指30秒"
      },
      {
        "type": "task",
        "text": "让对方抚摸你30秒"
      },
      {
        "type": "task",
        "text": "让对方为你口交30秒"
      },
      {
        "type": "task",
        "text": "从后面抱住对方抚摸30秒"
      },
      {
        "type": "task",
        "text": "让对方挑逗你的乳头30秒"
      },
      {
        "type": "task",
        "text": "让对方抚摸你30秒"
      },
      {
        "type": "task",
        "text": "为对方口交30秒"
      },
      {
        "type": "effect",
        "text": "好事多磨～退回到40格",
        "effect": {
          "type": "move",
          "value": -11
        }
      },
      {
        "type": "end",
        "text": "终点·前戏结束",
        "finish": true
      }
    ],
    "pools": {},
    "rules": {
      "receiver": "lander",
      "rerollOncePerCell": false,
      "finishReward": "终点·前戏结束"
    }
  },
  {
    "id": "board-lili-maid",
    "kind": "board",
    "name": "女仆版",
    "description": "来自 lili0926 · 50 格棋盘",
    "builtIn": true,
    "boardSize": 50,
    "cells": [
      {
        "type": "start",
        "text": "起点"
      },
      {
        "type": "task",
        "text": "自己开口亲对方15秒"
      },
      {
        "type": "task",
        "text": "对方用棒棒糖塞你嘴里再抽插"
      },
      {
        "type": "effect",
        "text": "后进3格",
        "effect": {
          "type": "move",
          "value": -3
        }
      },
      {
        "type": "task",
        "text": "用舌尖自慰阴蒂到对方说停"
      },
      {
        "type": "task",
        "text": "男主把你绑起来用跳蛋"
      },
      {
        "type": "task",
        "text": "自己抓奶到红"
      },
      {
        "type": "task",
        "text": "口含跳蛋被抽插"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "跪着为男主口交1分钟"
      },
      {
        "type": "task",
        "text": "男主打你屁股20下"
      },
      {
        "type": "task",
        "text": "用双乳为男主服务"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "男主从后面进入你"
      },
      {
        "type": "task",
        "text": "自己掰开给对方看"
      },
      {
        "type": "task",
        "text": "蒙眼被玩10分钟"
      },
      {
        "type": "task",
        "text": "强制高潮一次"
      },
      {
        "type": "task",
        "text": "用嘴接住并吞下"
      },
      {
        "type": "effect",
        "text": "后进3格",
        "effect": {
          "type": "move",
          "value": -3
        }
      },
      {
        "type": "task",
        "text": "绑住你无法动弹"
      },
      {
        "type": "task",
        "text": "男主任意使用你5分钟"
      },
      {
        "type": "task",
        "text": "口交到射"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "内射你并保持"
      },
      {
        "type": "task",
        "text": "自己说出最羞耻的话"
      },
      {
        "type": "task",
        "text": "打屁股到红"
      },
      {
        "type": "task",
        "text": "用跳蛋塞住走路"
      },
      {
        "type": "task",
        "text": "拉头发后入你"
      },
      {
        "type": "task",
        "text": "强制边缘3次"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "命令你自慰给对方看"
      },
      {
        "type": "task",
        "text": "口爆并保持含着"
      },
      {
        "type": "task",
        "text": "玩到你求饶"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "戴项圈被牵着走"
      },
      {
        "type": "task",
        "text": "完全束缚你"
      },
      {
        "type": "task",
        "text": "接受任何姿势"
      },
      {
        "type": "task",
        "text": "内射后不许清理"
      },
      {
        "type": "task",
        "text": "强制高潮两次"
      },
      {
        "type": "effect",
        "text": "后进3格",
        "effect": {
          "type": "move",
          "value": -3
        }
      },
      {
        "type": "task",
        "text": "蒙眼+耳塞"
      },
      {
        "type": "task",
        "text": "完全服从指令"
      },
      {
        "type": "task",
        "text": "使用你到腿软"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "自己求继续"
      },
      {
        "type": "task",
        "text": "打到留下印记"
      },
      {
        "type": "task",
        "text": "彻底臣服于男主"
      },
      {
        "type": "task",
        "text": "内射并感谢"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "end",
        "text": "终点·彻底成为女仆",
        "finish": true
      }
    ],
    "pools": {},
    "rules": {
      "receiver": "female",
      "rerollOncePerCell": false,
      "finishReward": "终点·彻底成为女仆"
    }
  },
  {
    "id": "board-lili-couple",
    "kind": "board",
    "name": "情侣版",
    "description": "来自 lili0926 · 48 格棋盘",
    "builtIn": true,
    "boardSize": 48,
    "cells": [
      {
        "type": "start",
        "text": "起点"
      },
      {
        "type": "task",
        "text": "互相深吻1分钟"
      },
      {
        "type": "task",
        "text": "脱掉对方一件衣服"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "用舌头舔对方耳朵"
      },
      {
        "type": "task",
        "text": "互相抚摸胸口"
      },
      {
        "type": "task",
        "text": "口交30秒"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "对方边摸边亲你"
      },
      {
        "type": "task",
        "text": "坐在对方腿上扭腰"
      },
      {
        "type": "task",
        "text": "互相手活1分钟"
      },
      {
        "type": "effect",
        "text": "后进3格",
        "effect": {
          "type": "move",
          "value": -3
        }
      },
      {
        "type": "task",
        "text": "69姿势30秒"
      },
      {
        "type": "task",
        "text": "对方从后面抱住你"
      },
      {
        "type": "task",
        "text": "自己说想要的方式"
      },
      {
        "type": "task",
        "text": "强制高潮"
      },
      {
        "type": "task",
        "text": "内射或射在你身上"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "保持插入不动1分钟"
      },
      {
        "type": "task",
        "text": "对方完全控制你"
      },
      {
        "type": "task",
        "text": "互相舔全身"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "换三个姿势"
      },
      {
        "type": "task",
        "text": "亲到你喘不过气"
      },
      {
        "type": "task",
        "text": "一起洗澡互相洗"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "在镜子前做"
      },
      {
        "type": "task",
        "text": "抱起来做"
      },
      {
        "type": "task",
        "text": "强制边缘后给"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "说十句骚话"
      },
      {
        "type": "task",
        "text": "咬你脖子留印"
      },
      {
        "type": "effect",
        "text": "后进3格",
        "effect": {
          "type": "move",
          "value": -3
        }
      },
      {
        "type": "task",
        "text": "用嘴喂对方喝水"
      },
      {
        "type": "task",
        "text": "从背后抱紧你"
      },
      {
        "type": "task",
        "text": "一起高潮"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "事后互相清理"
      },
      {
        "type": "task",
        "text": "再来一次"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "要求你扮演角色"
      },
      {
        "type": "task",
        "text": "完全敞开身体"
      },
      {
        "type": "task",
        "text": "互相摸到湿"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "要求你主动骑乘"
      },
      {
        "type": "task",
        "text": "亲吻到对方求停"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "end",
        "text": "终点·一起沉沦",
        "finish": true
      }
    ],
    "pools": {},
    "rules": {
      "receiver": "lander",
      "rerollOncePerCell": false,
      "finishReward": "终点·一起沉沦"
    }
  },
  {
    "id": "board-lili-private_adv",
    "kind": "board",
    "name": "私密进阶版",
    "description": "来自 lili0926 · 44 格棋盘",
    "builtIn": true,
    "boardSize": 44,
    "cells": [
      {
        "type": "start",
        "text": "起点"
      },
      {
        "type": "task",
        "text": "用手指插入自己"
      },
      {
        "type": "task",
        "text": "对方用跳蛋玩你"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "口交并吞咽"
      },
      {
        "type": "task",
        "text": "绑住你双手"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "打你屁股15下"
      },
      {
        "type": "task",
        "text": "自己骑乘1分钟"
      },
      {
        "type": "task",
        "text": "后入你"
      },
      {
        "type": "task",
        "text": "强制边缘3次"
      },
      {
        "type": "task",
        "text": "内射你"
      },
      {
        "type": "effect",
        "text": "后进3格",
        "effect": {
          "type": "move",
          "value": -3
        }
      },
      {
        "type": "task",
        "text": "完全服从指令"
      },
      {
        "type": "task",
        "text": "蒙眼使用你"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "用道具扩张"
      },
      {
        "type": "task",
        "text": "玩到你失控"
      },
      {
        "type": "task",
        "text": "强制高潮"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "命令你保持姿势"
      },
      {
        "type": "task",
        "text": "接受多重刺激"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "拉头发狠干你"
      },
      {
        "type": "task",
        "text": "自己求被使用"
      },
      {
        "type": "effect",
        "text": "后进3格",
        "effect": {
          "type": "move",
          "value": -3
        }
      },
      {
        "type": "task",
        "text": "完全填满你"
      },
      {
        "type": "task",
        "text": "不许高潮只能边缘"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "内射后展示"
      },
      {
        "type": "task",
        "text": "接受任何惩罚"
      },
      {
        "type": "task",
        "text": "玩到你哭"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "彻底打开身体"
      },
      {
        "type": "task",
        "text": "连续使用你"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "用跳蛋走完一圈"
      },
      {
        "type": "task",
        "text": "命令你自己说骚话"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "玩到你腿软站不住"
      },
      {
        "type": "task",
        "text": "强制保持插入"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "要求你自己掰开"
      },
      {
        "type": "end",
        "text": "终点·深度调教完成",
        "finish": true
      }
    ],
    "pools": {},
    "rules": {
      "receiver": "lander",
      "rerollOncePerCell": false,
      "finishReward": "终点·深度调教完成"
    }
  },
  {
    "id": "board-lili-sm",
    "kind": "board",
    "name": "SM版",
    "description": "来自 lili0926 · 53 格棋盘",
    "builtIn": true,
    "boardSize": 53,
    "cells": [
      {
        "type": "start",
        "text": "起点"
      },
      {
        "type": "task",
        "text": "跪姿等待指令"
      },
      {
        "type": "task",
        "text": "用项圈拉住你"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "鞭打你10下"
      },
      {
        "type": "task",
        "text": "给你戴口球5分钟"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "蒙眼+束缚你"
      },
      {
        "type": "task",
        "text": "强制边缘"
      },
      {
        "type": "task",
        "text": "完全使用你"
      },
      {
        "type": "effect",
        "text": "后进3格",
        "effect": {
          "type": "move",
          "value": -3
        }
      },
      {
        "type": "task",
        "text": "接受惩罚"
      },
      {
        "type": "task",
        "text": "对你滴蜡"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "夹上乳夹"
      },
      {
        "type": "task",
        "text": "强制保持姿势"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "鞭打到红"
      },
      {
        "type": "task",
        "text": "彻底臣服"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "把你当家具使用"
      },
      {
        "type": "task",
        "text": "接受感官剥夺"
      },
      {
        "type": "effect",
        "text": "后进3格",
        "effect": {
          "type": "move",
          "value": -3
        }
      },
      {
        "type": "task",
        "text": "命令你爬行"
      },
      {
        "type": "task",
        "text": "完全控制你的高潮"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "接受任何调教"
      },
      {
        "type": "task",
        "text": "标记你"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "蒙眼等待未知"
      },
      {
        "type": "task",
        "text": "拉扯乳夹"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "强制跪姿10分钟"
      },
      {
        "type": "task",
        "text": "使用你到求饶"
      },
      {
        "type": "effect",
        "text": "后进3格",
        "effect": {
          "type": "move",
          "value": -3
        }
      },
      {
        "type": "task",
        "text": "接受责罚不反抗"
      },
      {
        "type": "task",
        "text": "完全束缚无法动"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "命令你自己报数"
      },
      {
        "type": "task",
        "text": "使用你到失声"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "接受公开羞辱指令"
      },
      {
        "type": "task",
        "text": "强制保持张开"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "滴蜡后冷刺激"
      },
      {
        "type": "task",
        "text": "彻底放弃抵抗"
      },
      {
        "type": "effect",
        "text": "后进3格",
        "effect": {
          "type": "move",
          "value": -3
        }
      },
      {
        "type": "task",
        "text": "把你当道具使用"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "接受最终标记"
      },
      {
        "type": "task",
        "text": "完全剥夺名字"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "end",
        "text": "终点·完全奴隶",
        "finish": true
      }
    ],
    "pools": {},
    "rules": {
      "receiver": "female",
      "rerollOncePerCell": false,
      "finishReward": "终点·完全奴隶"
    }
  },
  {
    "id": "board-lili-butler",
    "kind": "board",
    "name": "男仆版",
    "description": "来自 lili0926 · 37 格棋盘",
    "builtIn": true,
    "boardSize": 37,
    "cells": [
      {
        "type": "start",
        "text": "起点"
      },
      {
        "type": "task",
        "text": "跪着为女主服务"
      },
      {
        "type": "task",
        "text": "女主踩踏你"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "用嘴清洁"
      },
      {
        "type": "task",
        "text": "女主任意使用你"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "接受女主指令"
      },
      {
        "type": "task",
        "text": "控制你的高潮"
      },
      {
        "type": "effect",
        "text": "后进3格",
        "effect": {
          "type": "move",
          "value": -3
        }
      },
      {
        "type": "task",
        "text": "为女主口交"
      },
      {
        "type": "task",
        "text": "女主骑乘你"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "接受责罚"
      },
      {
        "type": "task",
        "text": "女主玩弄你"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "完全服从女主"
      },
      {
        "type": "task",
        "text": "禁止你高潮"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "为女主做任何事"
      },
      {
        "type": "task",
        "text": "女主使用你到满意"
      },
      {
        "type": "effect",
        "text": "后进3格",
        "effect": {
          "type": "move",
          "value": -3
        }
      },
      {
        "type": "task",
        "text": "接受女主的一切"
      },
      {
        "type": "task",
        "text": "彻底调教你"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "跪着汇报状态"
      },
      {
        "type": "task",
        "text": "女主打你手心"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "用身体当座椅"
      },
      {
        "type": "task",
        "text": "女主控制你射精"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "接受女主羞辱"
      },
      {
        "type": "task",
        "text": "命令你保持跪姿"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "彻底成为女主的"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "end",
        "text": "终点·合格男仆",
        "finish": true
      }
    ],
    "pools": {},
    "rules": {
      "receiver": "male",
      "rerollOncePerCell": false,
      "finishReward": "终点·合格男仆"
    }
  },
  {
    "id": "board-lili-love",
    "kind": "board",
    "name": "恋爱版",
    "description": "来自 lili0926 · 50 格棋盘",
    "builtIn": true,
    "boardSize": 50,
    "cells": [
      {
        "type": "start",
        "text": "起点"
      },
      {
        "type": "task",
        "text": "深情对视10秒"
      },
      {
        "type": "task",
        "text": "轻吻对方额头"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "拥抱1分钟"
      },
      {
        "type": "task",
        "text": "说一句情话"
      },
      {
        "type": "task",
        "text": "互相喂食"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "亲吻到对方害羞"
      },
      {
        "type": "task",
        "text": "一起完成小事"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "牵手散步"
      },
      {
        "type": "task",
        "text": "为对方唱歌"
      },
      {
        "type": "effect",
        "text": "后进3格",
        "effect": {
          "type": "move",
          "value": -3
        }
      },
      {
        "type": "task",
        "text": "写情书给对方"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "互相按摩"
      },
      {
        "type": "task",
        "text": "一起看电影依偎"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "告白"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "接吻到喘不过气"
      },
      {
        "type": "task",
        "text": "抱你起来转圈"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "一起做喜欢的事"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "额头相抵"
      },
      {
        "type": "task",
        "text": "要求你说喜欢"
      },
      {
        "type": "effect",
        "text": "后进3格",
        "effect": {
          "type": "move",
          "value": -3
        }
      },
      {
        "type": "task",
        "text": "牵着不放开"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "轻轻咬嘴唇"
      },
      {
        "type": "task",
        "text": "互相靠着休息"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "再告白一次"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "为对方系鞋带"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "偷偷在耳边说想你"
      },
      {
        "type": "task",
        "text": "互相交换一件小物"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "一起数星星"
      },
      {
        "type": "task",
        "text": "要求你认真听完情话"
      },
      {
        "type": "effect",
        "text": "后进3格",
        "effect": {
          "type": "move",
          "value": -3
        }
      },
      {
        "type": "task",
        "text": "牵手十指相扣不放开"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "轻轻蹭对方鼻尖"
      },
      {
        "type": "task",
        "text": "一起许愿"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "end",
        "text": "终点·告白成功",
        "finish": true
      }
    ],
    "pools": {},
    "rules": {
      "receiver": "lander",
      "rerollOncePerCell": false,
      "finishReward": "终点·告白成功"
    }
  },
  {
    "id": "board-lili-private",
    "kind": "board",
    "name": "私密版",
    "description": "来自 lili0926 · 37 格棋盘",
    "builtIn": true,
    "boardSize": 37,
    "cells": [
      {
        "type": "start",
        "text": "起点"
      },
      {
        "type": "task",
        "text": "脱掉上衣"
      },
      {
        "type": "task",
        "text": "互相抚摸"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "口交30秒"
      },
      {
        "type": "task",
        "text": "插入你"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "换姿势"
      },
      {
        "type": "task",
        "text": "一起高潮"
      },
      {
        "type": "effect",
        "text": "后进3格",
        "effect": {
          "type": "move",
          "value": -3
        }
      },
      {
        "type": "task",
        "text": "从后面进入你"
      },
      {
        "type": "task",
        "text": "自己动"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "内射你"
      },
      {
        "type": "task",
        "text": "互相清理"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "再来一次"
      },
      {
        "type": "task",
        "text": "抱着你做"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "用玩具"
      },
      {
        "type": "effect",
        "text": "后进3格",
        "effect": {
          "type": "move",
          "value": -3
        }
      },
      {
        "type": "task",
        "text": "强制高潮"
      },
      {
        "type": "task",
        "text": "完全打开你"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "自己骑乘"
      },
      {
        "type": "task",
        "text": "要求你保持姿势"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "互相舔"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "从侧面进入你"
      },
      {
        "type": "task",
        "text": "换到镜子前"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "要求你说想要"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "一起到高潮"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "end",
        "text": "终点·满足",
        "finish": true
      }
    ],
    "pools": {},
    "rules": {
      "receiver": "lander",
      "rerollOncePerCell": false,
      "finishReward": "终点·满足"
    }
  },
  {
    "id": "board-lili-advanced",
    "kind": "board",
    "name": "高级版",
    "description": "来自 lili0926 · 34 格棋盘",
    "builtIn": true,
    "boardSize": 34,
    "cells": [
      {
        "type": "start",
        "text": "起点"
      },
      {
        "type": "task",
        "text": "完全束缚你"
      },
      {
        "type": "task",
        "text": "感官剥夺"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "多重刺激"
      },
      {
        "type": "task",
        "text": "强制边缘到哭"
      },
      {
        "type": "effect",
        "text": "后进3格",
        "effect": {
          "type": "move",
          "value": -3
        }
      },
      {
        "type": "task",
        "text": "彻底使用你"
      },
      {
        "type": "task",
        "text": "接受一切指令"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "连续高潮"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "玩到你失神"
      },
      {
        "type": "task",
        "text": "完全沦陷"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "接受最深调教"
      },
      {
        "type": "task",
        "text": "标记为所有物"
      },
      {
        "type": "effect",
        "text": "后进3格",
        "effect": {
          "type": "move",
          "value": -3
        }
      },
      {
        "type": "task",
        "text": "彻底失去抵抗"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "使用你到极限"
      },
      {
        "type": "task",
        "text": "强制保持张开"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "task",
        "text": "玩到你哭着求"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "接受未知惩罚"
      },
      {
        "type": "task",
        "text": "完全填满你"
      },
      {
        "type": "effect",
        "text": "后进3格",
        "effect": {
          "type": "move",
          "value": -3
        }
      },
      {
        "type": "task",
        "text": "失去时间感"
      },
      {
        "type": "effect",
        "text": "后进1格",
        "effect": {
          "type": "move",
          "value": -1
        }
      },
      {
        "type": "task",
        "text": "要求你自己数次数"
      },
      {
        "type": "task",
        "text": "彻底打开所有地方"
      },
      {
        "type": "effect",
        "text": "后进2格",
        "effect": {
          "type": "move",
          "value": -2
        }
      },
      {
        "type": "end",
        "text": "终点·完全沦陷",
        "finish": true
      }
    ],
    "pools": {},
    "rules": {
      "receiver": "lander",
      "rerollOncePerCell": false,
      "finishReward": "终点·完全沦陷"
    }
  }
];
