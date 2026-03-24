import { useEffect } from 'react'
import type { Dispatch } from 'react'
import type { GameAction, GameStatus } from '../game/types'

const KEY_ACTION_MAP: Record<string, GameAction['type']> = {
  ArrowLeft: 'MOVE_LEFT',
  ArrowRight: 'MOVE_RIGHT',
  ArrowDown: 'SOFT_DROP',
  ArrowUp: 'ROTATE',
  ' ': 'HARD_DROP',
  p: 'TOGGLE_PAUSE',
  P: 'TOGGLE_PAUSE',
  r: 'RESTART',
  R: 'RESTART',
}

const RUNNING_ONLY_ACTIONS: GameAction['type'][] = [
  'MOVE_LEFT',
  'MOVE_RIGHT',
  'SOFT_DROP',
  'ROTATE',
  'HARD_DROP',
]

export function useKeyboardControls(status: GameStatus, dispatch: Dispatch<GameAction>): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const actionType = KEY_ACTION_MAP[event.key]
      if (!actionType) {
        return
      }

      if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', ' '].includes(event.key)) {
        event.preventDefault()
      }

      if (status === 'gameover' && actionType !== 'RESTART') {
        return
      }

      if (status === 'idle' && actionType !== 'RESTART') {
        return
      }

      if (status === 'paused' && !['TOGGLE_PAUSE', 'RESTART'].includes(actionType)) {
        return
      }

      if (status !== 'running' && RUNNING_ONLY_ACTIONS.includes(actionType)) {
        return
      }

      dispatch({ type: actionType })
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [dispatch, status])
}
