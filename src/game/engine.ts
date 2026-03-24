import {
  BASE_TICK_MS,
  BOARD_HEIGHT,
  BOARD_WIDTH,
  LEVEL_STEP_LINES,
  MIN_TICK_MS,
  PIECE_TYPES,
  SCORE_TABLE,
} from './constants'
import { cloneMatrix, TETROMINO_SHAPES } from './tetrominoes'
import type { Board, GameAction, GameState, Matrix, Piece, PieceType } from './types'

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_HEIGHT }, () => Array.from({ length: BOARD_WIDTH }, () => null))
}

export function rotateMatrixCW(matrix: Matrix): Matrix {
  const size = matrix.length
  const rotated = Array.from({ length: size }, () => Array.from({ length: size }, () => 0))

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      rotated[x][size - 1 - y] = matrix[y][x]
    }
  }

  return rotated
}

export function shuffleBag(): PieceType[] {
  const bag = [...PIECE_TYPES]
  for (let i = bag.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[bag[i], bag[j]] = [bag[j], bag[i]]
  }
  return bag
}

function pullPieceType(bag: PieceType[]): { type: PieceType; bag: PieceType[] } {
  const source = bag.length ? [...bag] : shuffleBag()
  const type = source.shift() ?? 'I'
  return { type, bag: source }
}

export function createPiece(type: PieceType): Piece {
  const matrix = cloneMatrix(TETROMINO_SHAPES[type])
  const x = Math.floor((BOARD_WIDTH - matrix[0].length) / 2)
  return { type, matrix, x, y: 0 }
}

export function hasCollision(board: Board, piece: Piece): boolean {
  return piece.matrix.some((row, rowIndex) => {
    return row.some((value, colIndex) => {
      if (!value) {
        return false
      }

      const x = piece.x + colIndex
      const y = piece.y + rowIndex

      if (x < 0 || x >= BOARD_WIDTH || y >= BOARD_HEIGHT) {
        return true
      }

      if (y < 0) {
        return false
      }

      return Boolean(board[y][x])
    })
  })
}

function movePiece(piece: Piece, dx: number, dy: number): Piece {
  return { ...piece, x: piece.x + dx, y: piece.y + dy }
}

function mergePiece(board: Board, piece: Piece): Board {
  const merged = board.map((row) => [...row])

  piece.matrix.forEach((row, rowIndex) => {
    row.forEach((value, colIndex) => {
      if (!value) {
        return
      }
      const x = piece.x + colIndex
      const y = piece.y + rowIndex
      if (y >= 0) {
        merged[y][x] = piece.type
      }
    })
  })

  return merged
}

function clearLines(board: Board): { board: Board; cleared: number } {
  const remaining = board.filter((row) => row.some((cell) => !cell))
  const cleared = BOARD_HEIGHT - remaining.length

  if (cleared === 0) {
    return { board, cleared: 0 }
  }

  const emptyRows = Array.from({ length: cleared }, () => Array.from({ length: BOARD_WIDTH }, () => null))
  return { board: [...emptyRows, ...remaining], cleared }
}

function calculateLevel(lines: number): number {
  return Math.floor(lines / LEVEL_STEP_LINES) + 1
}

function calculateTickInterval(level: number): number {
  return Math.max(MIN_TICK_MS, BASE_TICK_MS - (level - 1) * 60)
}

function calculateLineScore(clearedLines: number, level: number): number {
  return (SCORE_TABLE[clearedLines] ?? 0) * level
}

function spawnNextPiece(state: GameState): GameState {
  const currentType = state.nextPieceType
  if (!currentType) {
    return state
  }

  const currentPiece = createPiece(currentType)
  const nextPull = pullPieceType(state.bag)

  if (hasCollision(state.board, currentPiece)) {
    return {
      ...state,
      currentPiece,
      nextPieceType: nextPull.type,
      bag: nextPull.bag,
      status: 'gameover',
    }
  }

  return {
    ...state,
    currentPiece,
    nextPieceType: nextPull.type,
    bag: nextPull.bag,
  }
}

function lockAndContinue(state: GameState): GameState {
  if (!state.currentPiece) {
    return state
  }

  const merged = mergePiece(state.board, state.currentPiece)
  const { board: clearedBoard, cleared } = clearLines(merged)

  const nextLines = state.lines + cleared
  const nextLevel = calculateLevel(nextLines)

  const nextState: GameState = {
    ...state,
    board: clearedBoard,
    score: state.score + calculateLineScore(cleared, nextLevel),
    lines: nextLines,
    level: nextLevel,
    tickInterval: calculateTickInterval(nextLevel),
    lastClearCount: cleared,
  }

  return spawnNextPiece(nextState)
}

function tryMove(state: GameState, dx: number, dy: number): GameState {
  if (!state.currentPiece) {
    return state
  }

  const moved = movePiece(state.currentPiece, dx, dy)
  if (hasCollision(state.board, moved)) {
    return state
  }

  return { ...state, currentPiece: moved, lastClearCount: 0 }
}

function tryRotate(state: GameState): GameState {
  if (!state.currentPiece) {
    return state
  }

  const rotated: Piece = {
    ...state.currentPiece,
    matrix: rotateMatrixCW(state.currentPiece.matrix),
  }

  const kicks = [0, -1, 1, -2, 2]
  for (const offset of kicks) {
    const kicked = { ...rotated, x: rotated.x + offset }
    if (!hasCollision(state.board, kicked)) {
      return { ...state, currentPiece: kicked, lastClearCount: 0 }
    }
  }

  return state
}

function softDrop(state: GameState): GameState {
  if (!state.currentPiece) {
    return state
  }

  const moved = movePiece(state.currentPiece, 0, 1)
  if (hasCollision(state.board, moved)) {
    return lockAndContinue(state)
  }

  return { ...state, currentPiece: moved, score: state.score + 1, lastClearCount: 0 }
}

function hardDrop(state: GameState): GameState {
  if (!state.currentPiece) {
    return state
  }

  let dropped = state.currentPiece
  let distance = 0
  while (!hasCollision(state.board, movePiece(dropped, 0, 1))) {
    dropped = movePiece(dropped, 0, 1)
    distance += 1
  }

  return lockAndContinue({
    ...state,
    currentPiece: dropped,
    score: state.score + distance * 2,
  })
}

function autoTick(state: GameState): GameState {
  if (!state.currentPiece) {
    return state
  }

  const moved = movePiece(state.currentPiece, 0, 1)
  if (hasCollision(state.board, moved)) {
    return lockAndContinue(state)
  }

  return { ...state, currentPiece: moved, lastClearCount: 0 }
}

export function getBoardWithCurrentPiece(state: GameState): Board {
  if (!state.currentPiece) {
    return state.board
  }

  const merged = state.board.map((row) => [...row])
  const piece = state.currentPiece

  piece.matrix.forEach((row, rowIndex) => {
    row.forEach((value, colIndex) => {
      if (!value) {
        return
      }

      const x = piece.x + colIndex
      const y = piece.y + rowIndex
      if (x >= 0 && x < BOARD_WIDTH && y >= 0 && y < BOARD_HEIGHT) {
        merged[y][x] = piece.type
      }
    })
  })

  return merged
}

export function createInitialState(): GameState {
  const firstBag = shuffleBag()
  const firstPull = pullPieceType(firstBag)
  const secondPull = pullPieceType(firstPull.bag)

  return {
    board: createEmptyBoard(),
    currentPiece: null,
    nextPieceType: firstPull.type,
    bag: secondPull.bag,
    score: 0,
    lines: 0,
    level: 1,
    tickInterval: BASE_TICK_MS,
    status: 'idle',
    lastClearCount: 0,
  }
}

function startNewGame(): GameState {
  const seed = createInitialState()
  const spawned = spawnNextPiece(seed)
  return { ...spawned, status: 'running' }
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START':
      return state.status === 'running' ? state : startNewGame()

    case 'RESTART':
      return startNewGame()

    case 'TOGGLE_PAUSE':
      if (state.status === 'running') {
        return { ...state, status: 'paused' }
      }
      if (state.status === 'paused') {
        return { ...state, status: 'running' }
      }
      return state

    case 'MOVE_LEFT':
      return state.status === 'running' ? tryMove(state, -1, 0) : state

    case 'MOVE_RIGHT':
      return state.status === 'running' ? tryMove(state, 1, 0) : state

    case 'ROTATE':
      return state.status === 'running' ? tryRotate(state) : state

    case 'SOFT_DROP':
      return state.status === 'running' ? softDrop(state) : state

    case 'HARD_DROP':
      return state.status === 'running' ? hardDrop(state) : state

    case 'TICK':
      return state.status === 'running' ? autoTick(state) : state

    default:
      return state
  }
}
