export type Cell = PieceType | null

export type Board = Cell[][]

export type PieceType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L'

export type Matrix = number[][]

export interface Piece {
  type: PieceType
  matrix: Matrix
  x: number
  y: number
}

export type GameStatus = 'idle' | 'running' | 'paused' | 'gameover'

export interface GameState {
  board: Board
  currentPiece: Piece | null
  nextPieceType: PieceType | null
  bag: PieceType[]
  score: number
  lines: number
  level: number
  tickInterval: number
  status: GameStatus
  lastClearCount: number
}

export type GameAction =
  | { type: 'START' }
  | { type: 'TOGGLE_PAUSE' }
  | { type: 'RESTART' }
  | { type: 'MOVE_LEFT' }
  | { type: 'MOVE_RIGHT' }
  | { type: 'ROTATE' }
  | { type: 'SOFT_DROP' }
  | { type: 'HARD_DROP' }
  | { type: 'TICK' }
