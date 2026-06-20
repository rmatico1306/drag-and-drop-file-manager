import { useEffect, useRef, useState } from 'react'
import { DndContext, DragOverlay, PointerSensor, useDroppable, useSensor, useSensors, type DragEndEvent, type DragMoveEvent, type DragStartEvent } from '@dnd-kit/core'
import { DraggablePiece } from './DraggablePiece'
import { PieceGraphic } from './PieceGraphic'
import { CANVAS_HEIGHT, CANVAS_WIDTH, kindLabel, pieceCatalog, snapTargets } from './pieces'
import { engineeringChecks } from './engineeringModel'
import type { PieceKind, PlacedPiece } from './types'

function TechnicalTank() {
  return <svg className="fixed-tank" viewBox="0 0 300 820" aria-label="Recipiente vertical fijo"><defs><linearGradient id="vesselFill" x1="0" x2="1"><stop offset="0" stopColor="#dfe4e2"/><stop offset=".48" stopColor="#fff"/><stop offset="1" stopColor="#cbd2cf"/></linearGradient></defs><g fill="url(#vesselFill)" stroke="currentColor" strokeWidth="3"><path d="M45 75C45 25 255 25 255 75v660c0 65-210 65-210 0z"/><ellipse cx="150" cy="75" rx="105" ry="42"/><path d="M45 155h210M45 275h210M45 430h210M45 585h210M45 700h210" strokeWidth="6"/><path d="M130 33V8h40v25M255 150h28v24h-28M255 365h28v24h-28M255 680h28v24h-28M17 500h28v24H17"/></g><g fill="none" stroke="#82908b" strokeWidth="1" strokeDasharray="7 6"><path d="M70 215h160M70 340h160M70 520h160M70 650h160"/></g><text x="150" y="395" textAnchor="middle">V-201</text><text x="150" y="420" textAnchor="middle">VERTICAL VESSEL</text></svg>
}

function PipingCanvas({ pieces, selectedId, magneticTargetId, onSelect }: { pieces: PlacedPiece[]; selectedId: string | null; magneticTargetId: string | null; onSelect: (id: string) => void }) {
  const { setNodeRef, isOver } = useDroppable({ id: 'piping-canvas' })
  const occupiedTargets = new Set(pieces.map((piece) => piece.targetId))
  const completedLines = new Set(snapTargets.map((target) => target.lineId).filter((lineId) => {
    const lineTargets = snapTargets.filter((target) => target.lineId === lineId)
    return lineTargets.length > 0 && lineTargets.every((target) => occupiedTargets.has(target.id))
  }))
  return <div ref={setNodeRef} className={`piping-canvas ${isOver ? 'drag-over' : ''}`}>
    <svg className="connection-guides" viewBox={`0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
      <path className={completedLines.has('L-100') ? 'assembled-network' : ''} d="M405 160V35H205V165"/>
      <path className={completedLines.has('L-200') ? 'assembled-network' : ''} d="M500 205H610V320"/>
      <path className={completedLines.has('L-300') ? 'assembled-network' : ''} d="M500 430H780V610H650"/>
      <path className={completedLines.has('L-400') ? 'assembled-network' : ''} d="M300 700H190V910"/>
      <path className={completedLines.has('L-500') ? 'assembled-network' : ''} d="M500 805H620C680 805 680 870 680 970"/>
      {snapTargets.map((target) => <g className={`${occupiedTargets.has(target.id) ? 'occupied-target' : ''} ${magneticTargetId === target.id ? 'magnetic-target' : ''}`} key={target.id}><circle cx={target.x} cy={target.y} r="13"/><circle cx={target.x} cy={target.y} r="4"/><text x={target.x} y={target.y - 20}>{target.label}</text></g>)}
    </svg>
    <TechnicalTank/>
    {pieces.map((piece) => <div key={piece.id} className="placed-wrapper" style={{ left: `${piece.x / CANVAS_WIDTH * 100}%`, top: `${piece.y / CANVAS_HEIGHT * 100}%` }}><DraggablePiece id={piece.id} kind={piece.kind} source="canvas" rotation={piece.rotation} selected={selectedId === piece.id} onSelect={() => onSelect(piece.id)}/></div>)}
    <div className="canvas-caption"><span>PLANO DE MONTAJE · P&amp;ID</span><small>Arrastra las piezas hasta los nodos punteados</small></div>
  </div>
}

export function PipingModule() {
  const [pieces, setPieces] = useState<PlacedPiece[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [activeKind, setActiveKind] = useState<PieceKind | null>(null)
  const [magneticTargetId, setMagneticTargetId] = useState<string | null>(null)
  const [message, setMessage] = useState('Selecciona una pieza y completa el circuito.')
  const canvasRef = useRef<HTMLDivElement>(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))
  const complete = pieces.length === snapTargets.length

  const rotateSelected = () => {
    if (!selectedId) return
    setPieces((current) => current.map((piece) => piece.id === selectedId ? { ...piece, rotation: (piece.rotation + 90) % 360 } : piece))
    setMessage('Pieza rotada 90°.')
  }
  const deleteSelected = () => {
    if (!selectedId) return
    setPieces((current) => current.filter((piece) => piece.id !== selectedId))
    setSelectedId(null)
    setMessage('Pieza retirada del plano.')
  }
  const reset = () => { setPieces([]); setSelectedId(null); setMessage('Plano reiniciado.') }
  const solve = () => {
    setPieces(snapTargets.map((target) => ({
      id: `solved-${target.id}`,
      kind: target.accepts[0],
      x: target.x,
      y: target.y,
      rotation: target.rotation,
      targetId: target.id,
    })))
    setSelectedId(null)
    setMessage('✓ Sistema resuelto: todas las conexiones son compatibles.')
  }

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'r') rotateSelected()
      if (event.key === 'Delete') deleteSelected()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  })

  const handleDragStart = (event: DragStartEvent) => setActiveKind(event.active.data.current?.kind as PieceKind)
  const handleDragMove = (event: DragMoveEvent) => {
    const kind = event.active.data.current?.kind as PieceKind
    const rect = canvasRef.current?.getBoundingClientRect()
    const translated = event.active.rect.current.translated
    if (!rect || !translated) return setMagneticTargetId(null)
    const x = ((translated.left + translated.width / 2 - rect.left) / rect.width) * CANVAS_WIDTH
    const y = ((translated.top + translated.height / 2 - rect.top) / rect.height) * CANVAS_HEIGHT
    const occupied = new Set(pieces.filter((piece) => piece.id !== event.active.id).map((piece) => piece.targetId))
    const closest = snapTargets.filter((target) => target.accepts.includes(kind) && !occupied.has(target.id)).map((target) => ({ id: target.id, distance: Math.hypot(target.x - x, target.y - y) })).sort((a, b) => a.distance - b.distance)[0]
    setMagneticTargetId(closest && closest.distance <= 145 ? closest.id : null)
  }
  const handleDragEnd = (event: DragEndEvent) => {
    setActiveKind(null)
    setMagneticTargetId(null)
    if (!event.over || event.over.id !== 'piping-canvas') return
    const kind = event.active.data.current?.kind as PieceKind
    const source = event.active.data.current?.source as 'palette' | 'canvas'
    const rect = canvasRef.current?.getBoundingClientRect()
    const translated = event.active.rect.current.translated
    if (!rect || !translated) return
    const x = ((translated.left + translated.width / 2 - rect.left) / rect.width) * CANVAS_WIDTH
    const y = ((translated.top + translated.height / 2 - rect.top) / rect.height) * CANVAS_HEIGHT
    const occupied = new Set(pieces.filter((piece) => piece.id !== event.active.id).map((piece) => piece.targetId))
    const match = snapTargets.filter((target) => target.accepts.includes(kind) && !occupied.has(target.id)).map((target) => ({ target, distance: Math.hypot(target.x - x, target.y - y) })).sort((a, b) => a.distance - b.distance)[0]
    if (!match || match.distance > 105) {
      setMessage(`Conexión inválida: ${kindLabel(kind)} necesita un punto compatible cercano.`)
      return
    }
    const placed: PlacedPiece = { id: source === 'canvas' ? String(event.active.id) : `${kind}-${crypto.randomUUID()}`, kind, x: match.target.x, y: match.target.y, rotation: match.target.rotation, targetId: match.target.id }
    setPieces((current) => source === 'canvas' ? current.map((piece) => piece.id === placed.id ? placed : piece) : [...current, placed])
    setSelectedId(placed.id)
    setMessage(`✓ ${kindLabel(kind)} conectada · ${match.target.rule}.`)
  }

  return <DndContext sensors={sensors} onDragStart={handleDragStart} onDragMove={handleDragMove} onDragCancel={() => { setActiveKind(null); setMagneticTargetId(null) }} onDragEnd={handleDragEnd}>
    <main className="piping-shell">
      <header className="piping-header"><div><p className="piping-kicker">Constructor industrial interactivo</p><h1>Piping LEGO</h1><p>Arma el circuito alrededor del tanque haciendo coincidir cada componente.</p></div><div className="piping-progress"><strong>{pieces.length}<span>/{snapTargets.length}</span></strong><small>Piezas colocadas</small></div></header>
      <section className="piping-workspace">
        <aside className="parts-panel">
          <div className="panel-heading"><div><span>Biblioteca</span><small>Arrastra una pieza</small></div><div className="panel-actions"><button className="solve-button" onClick={solve}>Resolver</button><button onClick={reset}>Reiniciar</button></div></div>
          <div className="parts-grid">{pieceCatalog.map((piece) => <div className="part-card" key={piece.kind}><DraggablePiece id={`palette-${piece.kind}`} kind={piece.kind} source="palette"/><div><strong>{piece.label}</strong><small>{piece.hint}</small></div></div>)}</div>
          <div className="reference-preview"><img src={new URL('../../piping2.jpg', import.meta.url).href} alt="Diagrama industrial piping2 de referencia"/><span>Referencia piping2</span></div>
          <div className="engineering-rules">
            <strong>Validación de ingeniería</strong>
            <span className={engineeringChecks.fittingRules ? 'valid' : ''}>✓ Diámetro vs. radio</span>
            <span className={engineeringChecks.supportClearance ? 'valid' : ''}>✓ Soportes a mínimo 6″</span>
            <span className={engineeringChecks.wallClearance ? 'valid' : ''}>✓ Clearance mínimo 1′-0″</span>
            <span className={engineeringChecks.staggeredSupports ? 'valid' : ''}>✓ Soportes escalonados</span>
          </div>
        </aside>
        <section className="canvas-panel">
          <div className="canvas-toolbar"><p className={message.startsWith('Conexión') ? 'error' : magneticTargetId ? 'magnet-message' : ''}>{magneticTargetId ? '● Imán activo · suelta para conectar' : message}</p><div><button disabled={!selectedId} onClick={rotateSelected}>↻ Rotar <kbd>R</kbd></button><button disabled={!selectedId} onClick={deleteSelected}>Eliminar <kbd>Del</kbd></button></div></div>
          <div ref={canvasRef}><PipingCanvas pieces={pieces} selectedId={selectedId} magneticTargetId={magneticTargetId} onSelect={setSelectedId}/></div>
        </section>
      </section>
      {complete && <div className="piping-complete" role="status"><div><span>✓</span><section><h2>¡Sistema completado!</h2><p>Las {snapTargets.length} piezas están conectadas correctamente.</p></section><button onClick={reset}>Construir de nuevo</button></div></div>}
    </main>
    <DragOverlay dropAnimation={{ duration: 260, easing: 'cubic-bezier(.2,.9,.2,1.15)' }}>{activeKind && <div className={`drag-preview ${magneticTargetId ? 'is-magnetic' : ''}`}><PieceGraphic kind={activeKind}/></div>}</DragOverlay>
  </DndContext>
}
