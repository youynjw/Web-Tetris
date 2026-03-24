import { NextPiecePreview } from './NextPiecePreview'
import type { GameStatus, PieceType } from '../game/types'

interface GamePanelProps {
  score: number
  level: number
  lines: number
  nextPieceType: PieceType | null
  status: GameStatus
}

const STATUS_TEXT: Record<GameStatus, string> = {
  idle: '未开始',
  running: '进行中',
  paused: '已暂停',
  gameover: '游戏结束',
}

export function GamePanel({ score, level, lines, nextPieceType, status }: GamePanelProps) {
  return (
    <aside className="panel">
      <h1 className="panel__title">Web Tetris</h1>

      <div className="panel__stats">
        <p>
          分数 <strong>{score}</strong>
        </p>
        <p>
          等级 <strong>{level}</strong>
        </p>
        <p>
          消行 <strong>{lines}</strong>
        </p>
        <p>
          状态 <strong>{STATUS_TEXT[status]}</strong>
        </p>
      </div>

      <div className="panel__next">
        <h2>下一个方块</h2>
        <NextPiecePreview type={nextPieceType} />
      </div>
    </aside>
  )
}
