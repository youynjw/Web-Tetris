import type { PieceType } from './types'

export const BOARD_WIDTH = 10
export const BOARD_HEIGHT = 20

export const BASE_TICK_MS = 800
export const MIN_TICK_MS = 120
export const LEVEL_STEP_LINES = 10

export const SCORE_TABLE: Record<number, number> = {
  0: 0,
  1: 100,
  2: 300,
  3: 500,
  4: 800,
}

export const PIECE_TYPES: PieceType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L']

export const PIECE_COLORS: Record<PieceType, string> = {
  I: '#38bdf8',
  O: '#facc15',
  T: '#a78bfa',
  S: '#4ade80',
  Z: '#fb7185',
  J: '#60a5fa',
  L: '#fb923c',
}
