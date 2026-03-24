interface GameOverModalProps {
  score: number
  onRestart: () => void
}

export function GameOverModal({ score, onRestart }: GameOverModalProps) {
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Game over">
      <div className="overlay__card">
        <h2>Game Over</h2>
        <p>最终得分：{score}</p>
        <button type="button" onClick={onRestart}>
          再来一局
        </button>
      </div>
    </div>
  )
}
