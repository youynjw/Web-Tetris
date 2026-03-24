import { BOARD_HEIGHT, BOARD_WIDTH, PIECE_COLORS } from '../game/constants'
import type { Board } from '../game/types'

interface GameBoardProps {
  board: Board
  clearFlash: boolean
}

export function GameBoard({ board, clearFlash }: GameBoardProps) {
  return (
    <div className={`board ${clearFlash ? 'board--flash' : ''}`} aria-label="Tetris board">
      {Array.from({ length: BOARD_HEIGHT }).map((_, rowIndex) =>
        Array.from({ length: BOARD_WIDTH }).map((__, colIndex) => {
          const cellType = board[rowIndex][colIndex]
          return (
            <div
              key={`${rowIndex}-${colIndex}`}
              className={`cell ${cellType ? 'cell--filled' : ''}`}
              style={cellType ? { backgroundColor: PIECE_COLORS[cellType] } : undefined}
            />
          )
        }),
      )}
    </div>
  )
}
