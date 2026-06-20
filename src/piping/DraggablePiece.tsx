import { useDraggable } from '@dnd-kit/core'
import { PieceGraphic } from './PieceGraphic'
import type { PieceKind } from './types'

type Props = { id: string; kind: PieceKind; source: 'palette' | 'canvas'; rotation?: number; selected?: boolean; onSelect?: () => void }

export function DraggablePiece({ id, kind, source, rotation = 0, selected, onSelect }: Props) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id, data: { kind, source } })
  return <button ref={setNodeRef} className={`technical-piece ${source} ${selected ? 'selected' : ''} ${isDragging ? 'dragging' : ''}`} style={transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined} onClick={onSelect} {...listeners} {...attributes}><PieceGraphic kind={kind} rotation={rotation}/></button>
}
