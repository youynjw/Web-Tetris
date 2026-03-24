# Web Tetris

Web 俄罗斯方块 MVP，基于 React + TypeScript + Vite。

## 本地运行

```bash
npm install
npm run dev
```

默认地址：`http://localhost:5173`

## 脚本

```bash
npm run dev      # 本地开发
npm run lint     # ESLint
npm run test     # Vitest 单元测试
npm run build    # 生产构建
npm run preview  # 预览构建产物
```

## MVP 功能

- 10x20 棋盘
- 7 种标准 Tetromino（I/O/T/S/Z/J/L）
- 左右移动、旋转、软降、硬降
- 自动下落与落定
- 消行、计分、等级与速度提升
- 开始 / 暂停 / 继续 / 重开 / 游戏结束
- 下一个方块预览
- 键盘控制
  - `←` 左移
  - `→` 右移
  - `↑` 旋转
  - `↓` 软降
  - `Space` 硬降
  - `P` 暂停/继续
  - `R` 重新开始

## 目录结构

```text
src/
  components/
    GameBoard.tsx
    GamePanel.tsx
    NextPiecePreview.tsx
    ControlsHelp.tsx
    GameOverModal.tsx
  game/
    constants.ts
    types.ts
    tetrominoes.ts
    engine.ts
  hooks/
    useGameLoop.ts
    useKeyboardControls.ts
  tests/
    engine.test.ts
```

## 技术说明

- 游戏逻辑在 `src/game/engine.ts`，与 UI 渲染解耦。
- UI 通过 `useReducer` 驱动状态流转，避免重复计时器。
- 后续可在当前结构上扩展 Hold、Ghost Piece、排行榜与移动端适配。
