type Props = { moves: number; seconds: number }

const formatTime = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

export function Stats({ moves, seconds }: Props) {
  return (
    <div className="stats" aria-live="polite">
      <div><span>Movimientos</span><strong>{moves}</strong></div>
      <div><span>Tiempo</span><strong>{formatTime(seconds)}</strong></div>
    </div>
  )
}
