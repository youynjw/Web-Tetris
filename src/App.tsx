import { useCallback, useMemo, useReducer } from 'react'
import { ControlsHelp } from './components/ControlsHelp'
import { GameBoard } from './components/GameBoard'
import { GameOverModal } from './components/GameOverModal'
import { GamePanel } from './components/GamePanel'
import { createInitialState, gameReducer, getBoardWithCurrentPiece } from './game/engine'
import { useGameLoop } from './hooks/useGameLoop'
import { useKeyboardControls } from './hooks/useKeyboardControls'
import './App.css'

function App() {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState)

  const board = useMemo(() => getBoardWithCurrentPiece(state), [state])
  const clearFlash = state.lastClearCount > 0

  const onTick = useCallback(() => {
    dispatch({ type: 'TICK' })
  }, [])

  useGameLoop(state.status === 'running', state.tickInterval, onTick)
  useKeyboardControls(state.status, dispatch)

  return (
    <main className="app-shell">
      <section className="play-zone">
        <div className="board-wrap">
          <GameBoard board={board} clearFlash={clearFlash} />
          {state.status === 'paused' && <div className="board-mask">暂停中</div>}
        </div>

        <div className="controls">
          <button type="button" onClick={() => dispatch({ type: 'START' })} disabled={state.status === 'running'}>
            {state.status === 'idle' ? '开始游戏' : '重新开局'}
          </button>

          <button
            type="button"
            onClick={() => dispatch({ type: 'TOGGLE_PAUSE' })}
            disabled={state.status === 'idle' || state.status === 'gameover'}
          >
            {state.status === 'paused' ? '继续' : '暂停'}
          </button>

          <button type="button" onClick={() => dispatch({ type: 'RESTART' })}>
            重新开始
          </button>
        </div>
      </section>

      <section className="side-zone">
        <GamePanel
          score={state.score}
          level={state.level}
          lines={state.lines}
          nextPieceType={state.nextPieceType}
          status={state.status}
        />
        <ControlsHelp />
      </section>

      {state.status === 'gameover' && (
        <GameOverModal score={state.score} onRestart={() => dispatch({ type: 'RESTART' })} />
      )}
    </main>
  )
}

export default App
