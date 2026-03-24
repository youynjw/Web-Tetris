import { useEffect } from 'react'

export function useGameLoop(isRunning: boolean, tickInterval: number, onTick: () => void): void {
  useEffect(() => {
    if (!isRunning) {
      return
    }

    const timer = window.setInterval(onTick, tickInterval)
    return () => {
      window.clearInterval(timer)
    }
  }, [isRunning, onTick, tickInterval])
}
