import { PIECE_COLORS } from '../game/constants'
import { TETROMINO_SHAPES } from '../game/tetrominoes'
import type { PieceType } from '../game/types'

interface NextPiecePreviewProps {
  type: PieceType | null
}

export function NextPiecePreview({ type }: NextPiecePreviewProps) {
  const matrix = type ? TETROMINO_SHAPES[type] : null

  return (
    <div className="preview" aria-label="Next piece preview">
      {Array.from({ length: 4 }).map((_, rowIndex) =>
        Array.from({ length: 4 }).map((__, colIndex) => {
          const filled = Boolean(matrix?.[rowIndex]?.[colIndex])
          return (
            <div
              key={`${rowIndex}-${colIndex}`}
              className={`preview-cell ${filled ? 'preview-cell--filled' : ''}`}
              style={filled && type ? { backgroundColor: PIECE_COLORS[type] } : undefined}
            />
          )
        }),
      )}
    </div>
  )
}
