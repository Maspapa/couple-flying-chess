# 情侣飞行棋 (Couples Ludo)

这是一个专为情侣设计的互动飞行棋 Web 应用。不仅保留了经典飞行棋的乐趣，还加入了自定义任务卡、主题管理以及 AI 辅助导入等现代化功能，增进情侣间的互动与趣味。

在线预览：[cpfly.top](https://cpfly.top/)

## ✨ 功能特性

- **自定义主题**: 用户可以创建属于自己的游戏主题，设置特定的惩罚或奖励任务。
- **性别适用范围**: 支持设置主题的适用对象（通用、仅限男方、仅限女方），在游戏配置阶段智能过滤。
- **AI 智能导入**: 支持通过 AI 生成任务列表，并一键导入到主题中，快速丰富游戏内容。
- **本地存储**: 游戏进度和自定义主题自动保存到浏览器本地存储（LocalStorage），随时继续游戏。
- **扩展配置**: 主题库支持导入 / 导出 JSON 扩展包，也能直接读取 [QingLv](https://github.com/hoothin/QingLv) 的 `.dat` 配置（LGB1 + zlib），内置了「SM」主题。
- **v2 内容扩展**: 骰子、真心话、姿势卡和飞行棋的进阶棋盘支持在各自玩法里导入自定义词库 / 题库 / 图片包 / 棋盘；主题库已内置 23 套主题、约 1000 条任务。
- **玩法扩展**: 首页和底部导航都有「玩法扩展」入口。已上线飞行棋（经典 / 进阶）、任务卡牌、真心话大冒险、扫雷、亲密骰子、姿势卡和「随便聊聊」。
- **随机话题**: 「随便聊聊」内置 686 个话题，随机抽取、同一轮不重复、可随时换一个；成人向话题穿插其中并带 18+ 标记。
- **移动端适配**: 采用响应式设计，完美适配手机端操作体验。

## 🧩 扩展配置

主题库页面有「导入扩展」「导出主题」两个按钮。导入时同名主题会被新任务覆盖，新名称的主题会追加到主题库。

JSON 扩展包格式：

```json
{
  "format": "couple-ludo-extension",
  "version": 1,
  "themes": [
    {
      "name": "我的主题",
      "desc": "说明",
      "audience": "common",
      "tasks": ["任务一", "任务二"]
    }
  ]
}
```

- `audience`：`common`（通用）/ `male`（仅男方）/ `female`（仅女方）。
- 也可以只写 `{ "themes": [...] }`、主题数组，或单个 `{ "name": "...", "tasks": [...] }`。
- QingLv `.dat` 文件会去掉出发和终点事件（`1,1` / `11,11` / `6,6`），其余事件拼成「事件名：描述」作为任务。
- 导出按钮会把当前主题库导成同样的 JSON 格式，方便以后修改再导入。

## 📦 v2 内容包

骰子、真心话和扫雷共用的题库，使用独立的 v2 内容格式，不会影响上面的旧主题格式：

```json
{
  "format": "couple-ludo-content",
  "version": 2,
  "packs": [
    {
      "kind": "truth-dare",
      "name": "我的题库",
      "description": "说明",
      "truth": ["真心话一"],
      "dare": ["大冒险一"]
    },
    {
      "kind": "dice-action",
      "name": "我的动作",
      "words": ["动作一", "动作二"]
    },
    {
      "kind": "dice-body",
      "name": "我的部位",
      "description": "说明",
      "words": ["部位一", "部位二"]
    }
  ]
}
```

- 在「真心话大冒险」设置页点「导入题库」，导入后扫雷模式也会看到同一套题库。
- 在「亲密骰子」设置页点「导入词库」，可以同时导入动作和部位词库。
- 在「姿势卡」设置页点「导入图片包」，选择本地图片即可；图片保存在浏览器的 IndexedDB 中，不会写入 localStorage。
- 在「飞行棋」的进阶设置页点「导入棋盘」，可以导入 `kind: "board"` 的 v2 内容包。棋盘字段包括 `boardSize`（20–56）、`cells`（每格的 `type` / 可选 `text` / `effect` / `finish`）、`pools`（按类型抽取的任务池）、`sceneCardPools` 和 `rules`（`receiver`、`rerollOncePerCell`、`finishReward`）。
- 自定义内容包按「类型 + 名称」管理；同名再次导入会更新，内置内容包不能被覆盖或删除。
- 旧的主题 JSON 扩展包和 QingLv `.dat` 继续走原来的导入入口，两者互不冲突。

## 🎮 玩法扩展

这个项目采用「游戏外壳 + 内置玩法扩展 + 题库扩展包」的结构：

- 首页的「玩法扩展」按钮和底部导航的「扩展」都会进入扩展中心。
- 已上线：
  - **飞行棋**：经典 49 格和进阶可变大棋盘合并在一个入口。点进去选「经典 / 进阶」；两套规则共用大棋盘、3D 骰子和逐格前进动画，骰子独立旋转，踩中格子后先显示任务卡背，轻触翻转揭开卡面。经典保留主题任务、幸运/陷阱和追尾，首页也保留经典快捷开始；进阶支持 20–56 格棋盘、固定接受方、按性别抽任务、效果格、场景卡、计时器和自定义棋盘。
  - 首页本身保留「经典飞行棋」快捷开始；扩展中心的入口只有一个，两个入口都进入同一套新版游戏界面。
  - **任务卡牌**：双方各选一个主题，轮流抽任务卡，不用骰子。
  - **真心话大冒险**：6 套内置题库，轮流选真心话或大冒险。
  - **随便聊聊**：随机抽一个聊天话题，直接显示在卡片上，点「换一个」继续；同一轮不重复，成人向话题会显示 18+ 标记。
  - **扫雷**：6×6 方格，真心话 / 大冒险 / 主题任务 / 空白 / 炸弹；炸弹由对方指定任务类型。
  - **亲密骰子**：上骰子动作词库 × 下骰子部位词库，轮流出结果。
  - **姿势卡**：从 121 张姿势图片卡里轮流抽取。
- 主题题库继续支持导入 JSON / QingLv `.dat`；骰子、真心话、姿势卡和棋盘的自定义内容在各自玩法设置页导入。所有内容只保存在当前浏览器本地。

玩法代码位于 `src/plugins/`：每个玩法有自己的组件，并在 `src/plugins/registry.ts` 中注册。新增内容题库不需要改代码，新增玩法需要添加插件并重新构建。

真心话大冒险和扫雷模式里的真心话 / 大冒险题目整理自 [jiazhuguanhua/Sky-Journey-for-Two](https://github.com/jiazhuguanhua/Sky-Journey-for-Two)；亲密骰子的动作和部位词库、姿势卡的 121 张图片、扫雷专用题库和 12 套旧版主题来自 [Youlookfunny/couple-flying-chess](https://github.com/Youlookfunny/couple-flying-chess)；另外 5 套主题来自 [woniu9524/love-ludo](https://github.com/woniu9524/love-ludo)。

飞行棋进阶模式的默认棋盘和规则参考自 [jsntcheng/xxx_party_game](https://github.com/jsntcheng/xxx_party_game)，9 张主题棋盘来自 [lili0926/player](https://github.com/lili0926/player)。

「随便聊聊」的话题在 Aron 36、[Frankie Cards](https://github.com/SonghaiFan/frankie-cards)、[心动一下](https://github.com/libaoxun688/heartbeat-for-two)、[我们之间](https://github.com/rockyanyan/between-us)、[双人房](https://github.com/csdsq/love-room)、[涩涩大富翁](https://github.com/RennAkira/spicy-monopoly)、[Just Us](https://github.com/harsha-nimmagadda/couple-games) 和 [Couple Questions](https://github.com/lvheguo5-hub/couple-questions) 的基础上逐条用中文口语重新编写，删除了不适合情侣聊天、过于西式或问卷式的内容，以及异地/长期分开相关的题目。当前保留 686 条，其中成人向 170 条，带 18+ 标记。

## 🛠️ 技术栈

- **前端框架**: [React](https://react.dev/) (v18)
- **构建工具**: [Vite](https://vitejs.dev/)
- **编程语言**: [TypeScript](https://www.typescriptlang.org/)
- **样式方案**: [Tailwind CSS](https://tailwindcss.com/)
- **图标库**: [Lucide React](https://lucide.dev/)

## 🚀 快速开始

### 环境要求

- Node.js (推荐 v16+)
- npm 或 pnpm

### 安装步骤

1. 克隆项目到本地：
   ```bash
   git clone <repository-url>
   cd ludo
   ```

2. 安装依赖：
   ```bash
   npm install
   # 或者
   pnpm install
   ```

3. 启动开发服务器：
   ```bash
   npm run dev
   # 或者
   pnpm dev
   ```

4. 打开浏览器访问 `http://localhost:5173` 即可开始体验。

## 📂 项目结构

```
src/
├── components/         # UI 组件
│   ├── modals/         # 弹窗组件 (主题创建、编辑、AI导入等)
│   ├── views/          # 页面视图 (首页、游戏页、主题列表页)
│   └── ...             # 其他基础组件 (骰子、棋盘等)
├── data/               # 静态数据 (默认主题)
├── hooks/              # 自定义 Hooks (游戏状态管理 useGameState)
├── plugins/            # 内置玩法扩展 (飞行棋、任务卡牌、真心话大冒险等)
├── types/              # TypeScript 类型定义
├── utils/              # 工具函数 (游戏逻辑、存储处理)
├── App.tsx             # 根组件
└── main.tsx            # 入口文件
```

## 🎮 玩法说明

1. **配置阶段**: 双方玩家选择各自的代表角色（男方/女方）及游戏主题。
2. **主题管理**: 在“主题库”中可以新建主题，手动添加任务或通过 AI 批量导入任务。
3. **游戏进行**: 轮流掷骰子移动棋子，触发格子事件或完成任务卡挑战。
4. **胜利条件**: 率先到达终点的玩家获胜。


## 📄 许可证

MIT License
