import { useRef, useState } from 'react'

type Props = {
  pieces: number[]
  gridSize: number
  imageUrl: string
  onSwap: (from: number, to: number) => void
}

export function PuzzleBoard({ pieces, gridSize, imageUrl, onSwap }: Props) {
  const [dragging, setDragging] = useState<number | null>(null)
  const dragOrigin = useRef<number | null>(null)

  const finishDrag = (clientX: number, clientY: number) => {
    const from = dragOrigin.current
    const target = document.elementsFromPoint(clientX, clientY)
      .find((element) => element instanceof HTMLElement && element.dataset.slot !== undefined) as HTMLElement | undefined
    const to = target?.dataset.slot ? Number(target.dataset.slot) : null

    if (from !== null && to !== null && from !== to) onSwap(from, to)
    dragOrigin.current = null
    setDragging(null)
  }

  return (
    <div
      className="puzzle-board"
      style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}
      aria-label={`Rompecabezas de ${gridSize} por ${gridSize}`}
    >
      {pieces.map((piece, slot) => {
        const row = Math.floor(piece / gridSize)
        const column = piece % gridSize
        const correct = piece === slot
        return (
          <button
            type="button"
            className={`piece ${correct ? 'is-correct' : ''} ${dragging === slot ? 'is-dragging' : ''}`}
            data-slot={slot}
            key={piece}
            aria-label={`Pieza ${piece + 1}${correct ? ', posición correcta' : ''}`}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId)
              dragOrigin.current = slot
              setDragging(slot)
            }}
            onPointerUp={(event) => finishDrag(event.clientX, event.clientY)}
            onPointerCancel={() => {
              dragOrigin.current = null
              setDragging(null)
            }}
            style={{
              backgroundImage: `url("${imageUrl}")`,
              backgroundSize: `${gridSize * 100}% ${gridSize * 100}%`,
              backgroundPosition: `${gridSize === 1 ? 0 : (column * 100) / (gridSize - 1)}% ${gridSize === 1 ? 0 : (row * 100) / (gridSize - 1)}%`,
            }}
          >
            {correct && <span className="correct-mark" aria-hidden="true">✓</span>}
          </button>
        )
      })}
    </div>
  )
}
