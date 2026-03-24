import { describe, expect, it } from 'vitest'
import { BOARD_HEIGHT, BOARD_WIDTH } from '../game/constants'
import { createEmptyBoard, createPiece, gameReducer, hasCollision, rotateMatrixCW } from '../game/engine'
import type { GameState } from '../game/types'

function buildRunningState(): GameState {
  const board = createEmptyBoard()
  const piece = createPiece('I')
  return {
    board,
    currentPiece: piece,
    nextPieceType: 'O',
    bag: ['T', 'S', 'Z', 'J', 'L', 'I'],
    score: 0,
    lines: 0,
    level: 1,
    tickInterval: 800,
    status: 'running',
    lastClearCount: 0,
  }
}

describe('tetris engine', () => {
  it('detects border collision', () => {
    const board = createEmptyBoard()
    const piece = createPiece('O')
    piece.x = -1
    expect(hasCollision(board, piece)).toBe(true)
  })

  it('rotates matrix clockwise', () => {
    const matrix = [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ]
    const rotated = rotateMatrixCW(matrix)
    expect(rotated).toEqual([
      [0, 1, 1],
      [0, 1, 0],
      [0, 1, 0],
    ])
  })

  it('clears one line and increases score', () => {
    const state = buildRunningState()
    const row = BOARD_HEIGHT - 1
    for (let x = 0; x < BOARD_WIDTH; x += 1) {
      state.board[row][x] = 'J'
    }
    state.board[row][4] = null
    state.board[row][5] = null
    state.currentPiece = createPiece('O')
    state.currentPiece.x = 4
    state.currentPiece.y = BOARD_HEIGHT - 2

    const dropped = gameReducer(state, { type: 'SOFT_DROP' })
    expect(dropped.lines).toBe(1)
    expect(dropped.score).toBeGreaterThanOrEqual(100)
    expect(dropped.level).toBe(1)
  })

  it('enters game over if spawning collides', () => {
    const state = buildRunningState()
    for (let y = 0; y < 2; y += 1) {
      for (let x = 3; x < 7; x += 1) {
        state.board[y][x] = 'L'
      }
    }
    state.currentPiece = createPiece('O')
    state.currentPiece.x = 0
    state.currentPiece.y = BOARD_HEIGHT - 2

    const next = gameReducer(state, { type: 'HARD_DROP' })
    expect(next.status).toBe('gameover')
  })
})
