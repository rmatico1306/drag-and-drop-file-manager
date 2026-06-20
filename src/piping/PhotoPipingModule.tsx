import { useEffect, useRef, useState, type CSSProperties, type MutableRefObject } from 'react'
import { DndContext, DragOverlay, PointerSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent, type DragMoveEvent, type DragStartEvent } from '@dnd-kit/core'

const IMAGE_WIDTH = 879
const IMAGE_HEIGHT = 1024
const imageUrl = new URL('../../piping2.jpg', import.meta.url).href
const tankCrop = { x: 262, y: 82, width: 218, height: 935 }

type PhotoPiece = {
  id: string
  label: string
  x: number
  y: number
  width: number
  height: number
}

// Cada rectángulo toma sus píxeles directamente de piping2.jpg.
const photoPieces: PhotoPiece[] = [
  { id: 'top-left-elbow', label: 'Codo y bajante superior', x: 184, y: 0, width: 80, height: 218 },
  { id: 'top-run', label: 'Tramo superior', x: 244, y: 0, width: 120, height: 62 },
  { id: 'top-right-elbow', label: 'Codo superior', x: 330, y: 0, width: 76, height: 132 },
  { id: 'upper-left-support', label: 'Soporte superior', x: 178, y: 175, width: 92, height: 70 },
  { id: 'left-guide-run', label: 'Tubo y guía lateral', x: 180, y: 230, width: 82, height: 230 },
  { id: 'upper-right-outlet', label: 'Salida superior derecha', x: 452, y: 172, width: 118, height: 174 },
  { id: 'inner-support', label: 'Soporte interior', x: 325, y: 150, width: 88, height: 420 },
  { id: 'main-valve', label: 'Válvula principal', x: 450, y: 392, width: 90, height: 78 },
  { id: 'main-run', label: 'Tramo principal', x: 522, y: 392, width: 112, height: 78 },
  { id: 'main-loop', label: 'Lazo exterior', x: 595, y: 390, width: 82, height: 285 },
  { id: 'platform', label: 'Plataforma', x: 455, y: 470, width: 150, height: 100 },
  { id: 'middle-left-support', label: 'Soporte medio', x: 175, y: 470, width: 105, height: 155 },
  { id: 'left-valve', label: 'Válvula izquierda', x: 188, y: 646, width: 105, height: 90 },
  { id: 'left-offset', label: 'Offset inferior izquierdo', x: 164, y: 690, width: 105, height: 275 },
  { id: 'lower-right-valve', label: 'Válvula inferior', x: 450, y: 780, width: 118, height: 92 },
  { id: 'lower-right-offset', label: 'Curva inferior derecha', x: 510, y: 790, width: 105, height: 205 },
  { id: 'lower-left-support', label: 'Soporte inferior izquierdo', x: 178, y: 835, width: 105, height: 120 },
  { id: 'lower-right-support', label: 'Soporte inferior derecho', x: 535, y: 890, width: 110, height: 100 },
]

const spriteStyle = (piece: PhotoPiece) => ({
  backgroundImage: `url("${imageUrl}")`,
  backgroundSize: `${(IMAGE_WIDTH / piece.width) * 100}% ${(IMAGE_HEIGHT / piece.height) * 100}%`,
  backgroundPosition: `${piece.x === 0 ? 0 : (piece.x / (IMAGE_WIDTH - piece.width)) * 100}% ${piece.y === 0 ? 0 : (piece.y / (IMAGE_HEIGHT - piece.height)) * 100}%`,
})

function useTransparentCrops() {
  const [sprites, setSprites] = useState<Record<string, string>>({})
  const [tank, setTank] = useState('')

  useEffect(() => {
    const source = new Image()
    source.src = imageUrl
    source.onload = () => {
      const extract = (crop: { x: number; y: number; width: number; height: number }) => {
        const canvas = document.createElement('canvas')
        canvas.width = crop.width
        canvas.height = crop.height
        const context = canvas.getContext('2d', { willReadFrequently: true })!
        context.drawImage(source, crop.x, crop.y, crop.width, crop.height, 0, 0, crop.width, crop.height)
        const pixels = context.getImageData(0, 0, crop.width, crop.height)
        for (let index = 0; index < pixels.data.length; index += 4) {
          const brightness = (pixels.data[index] + pixels.data[index + 1] + pixels.data[index + 2]) / 3
          // Borra fondo, cuadrícula y bordes antialias claros; conserva los trazos técnicos.
          if (brightness >= 210) pixels.data[index + 3] = 0
          else if (brightness > 155) pixels.data[index + 3] = Math.round(255 * (210 - brightness) / 55)
        }
        context.putImageData(pixels, 0, 0)
        return canvas.toDataURL('image/png')
      }
      setSprites(Object.fromEntries(photoPieces.map((piece) => [piece.id, extract(piece)])))
      setTank(extract(tankCrop))
    }
  }, [])

  return { sprites, tank }
}

function PhotoTile({ piece, sprite, disabled = false }: { piece: PhotoPiece; sprite?: string; disabled?: boolean }) {
  const { setNodeRef, listeners, attributes, isDragging } = useDraggable({ id: piece.id, disabled, data: { piece, source: 'palette' } })
  return <button ref={setNodeRef} className={`photo-tile ${disabled ? 'used' : ''} ${isDragging ? 'dragging' : ''}`} {...listeners} {...attributes} disabled={disabled}>
    <span className="photo-crop transparent" style={{ backgroundImage: `url("${sprite ?? ''}")`, aspectRatio: `${piece.width}/${piece.height}` }}/>
    <small>{piece.label}</small>
  </button>
}

function PlacedPhotoTile({ piece, sprite, position, magnetic, onRemove }: { piece: PhotoPiece; sprite?: string; position: CSSProperties; magnetic: boolean; onRemove: () => void }) {
  const { setNodeRef, listeners, attributes, transform, isDragging } = useDraggable({ id: `placed-${piece.id}`, data: { piece, source: 'placed' } })
  return <div ref={setNodeRef} className={`photo-placed-shell ${isDragging ? 'dragging' : ''}`} style={{ ...position, transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined }}>
    <button className="photo-placed-remove" title="Quitar pieza" aria-label={`Quitar ${piece.label}`} onPointerDown={(event) => event.stopPropagation()} onClick={(event) => { event.stopPropagation(); onRemove() }}>×</button>
    <div className={`photo-placed transparent visible ${magnetic ? 'magnetic' : ''}`} style={{ inset: 0, backgroundImage: `url("${sprite ?? ''}")` }} {...listeners} {...attributes}/>
  </div>
}

function PhotoCanvas({ placed, activeId, magnetic, wrong, canvasRef, sprites, tank, onRemove }: { placed: Set<string>; activeId: string | null; magnetic: string | null; wrong: string | null; canvasRef: MutableRefObject<HTMLDivElement | null>; sprites: Record<string, string>; tank: string; onRemove: (id: string) => void }) {
  const { setNodeRef, isOver } = useDroppable({ id: 'photo-canvas' })
  const completed = placed.size === photoPieces.length
  return <div ref={(node) => { setNodeRef(node); canvasRef.current = node }} className={`photo-canvas ${isOver ? 'is-over' : ''} ${completed ? 'completed' : ''}`}>
    {tank && <img className="photo-tank-only" src={tank} alt="Tanque vertical fijo" style={{ left: `${tankCrop.x / IMAGE_WIDTH * 100}%`, top: `${tankCrop.y / IMAGE_HEIGHT * 100}%`, width: `${tankCrop.width / IMAGE_WIDTH * 100}%`, height: `${tankCrop.height / IMAGE_HEIGHT * 100}%` }}/>} 
    {photoPieces.map((piece, index) => {
      const position = { left: `${piece.x / IMAGE_WIDTH * 100}%`, top: `${piece.y / IMAGE_HEIGHT * 100}%`, width: `${piece.width / IMAGE_WIDTH * 100}%`, height: `${piece.height / IMAGE_HEIGHT * 100}%` }
      return <div key={piece.id}>
        {(!placed.has(piece.id) || activeId === piece.id) && <div className={`photo-target ${magnetic === piece.id ? 'hot' : ''} ${wrong === piece.id ? 'wrong' : ''}`} style={position}><span>{index + 1}</span></div>}
        {placed.has(piece.id) && <PlacedPhotoTile piece={piece} sprite={sprites[piece.id]} position={position} magnetic={magnetic === piece.id} onRemove={() => onRemove(piece.id)}/>} 
      </div>
    })}
  </div>
}

export function PhotoPipingModule() {
  const [placed, setPlaced] = useState<Set<string>>(new Set())
  const [active, setActive] = useState<PhotoPiece | null>(null)
  const [magnetic, setMagnetic] = useState<string | null>(null)
  const [wrong, setWrong] = useState<string | null>(null)
  const [status, setStatus] = useState('Arrastra cada bloque hacia su ranura numerada.')
  const canvasRef = useRef<HTMLDivElement | null>(null)
  const { sprites, tank } = useTransparentCrops()
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))
  const complete = placed.size === photoPieces.length

  const dragStart = (event: DragStartEvent) => setActive(event.active.data.current?.piece as PhotoPiece)
  const distanceToTarget = (event: DragMoveEvent | DragEndEvent, piece: PhotoPiece) => {
    const canvas = canvasRef.current?.getBoundingClientRect()
    const translated = event.active.rect.current.translated
    if (!canvas || !translated) return Number.POSITIVE_INFINITY
    const x = ((translated.left + translated.width / 2 - canvas.left) / canvas.width) * IMAGE_WIDTH
    const y = ((translated.top + translated.height / 2 - canvas.top) / canvas.height) * IMAGE_HEIGHT
    return Math.hypot(x - (piece.x + piece.width / 2), y - (piece.y + piece.height / 2))
  }
  const dragMove = (event: DragMoveEvent) => {
    const piece = event.active.data.current?.piece as PhotoPiece
    const threshold = Math.max(58, Math.min(piece.width, piece.height) * .7)
    setMagnetic(distanceToTarget(event, piece) <= threshold ? piece.id : null)
  }
  const dragEnd = (event: DragEndEvent) => {
    const piece = event.active.data.current?.piece as PhotoPiece
    const source = event.active.data.current?.source as 'palette' | 'placed'
    const threshold = Math.max(58, Math.min(piece.width, piece.height) * .7)
    const correct = event.over?.id === 'photo-canvas' && distanceToTarget(event, piece) <= threshold
    if (correct) {
      setMagnetic(piece.id)
      window.setTimeout(() => setMagnetic(null), 420)
      setPlaced((current) => new Set(current).add(piece.id))
      setStatus(`✓ ${piece.label} encajó correctamente.`)
      setWrong(null)
    } else if (event.over?.id === 'photo-canvas') {
      if (source === 'placed') {
        setPlaced((current) => { const next = new Set(current); next.delete(piece.id); return next })
        setStatus(`${piece.label} fue retirada y volvió a la biblioteca.`)
      } else {
        setWrong(piece.id)
        setStatus(`Posición incorrecta. Busca la ranura ${photoPieces.findIndex((item) => item.id === piece.id) + 1}.`)
        window.setTimeout(() => setWrong(null), 650)
      }
    } else if (source === 'placed') {
      setPlaced((current) => { const next = new Set(current); next.delete(piece.id); return next })
      setStatus(`${piece.label} fue retirada y volvió a la biblioteca.`)
    }
    setActive(null)
    if (!correct) setMagnetic(null)
  }
  const reset = () => { setPlaced(new Set()); setMagnetic(null); setWrong(null); setStatus('Plano reiniciado.') }
  const solve = () => { setPlaced(new Set(photoPieces.map((piece) => piece.id))); setStatus('✓ Imagen reconstruida exactamente.') }
  const removePiece = (id: string) => {
    setPlaced((current) => { const next = new Set(current); next.delete(id); return next })
    setStatus('Pieza retirada. Ya está disponible en la biblioteca.')
  }

  return <DndContext sensors={sensors} onDragStart={dragStart} onDragMove={dragMove} onDragEnd={dragEnd} onDragCancel={() => { setActive(null); setMagnetic(null) }}>
    <main className="photo-shell">
      <header className="photo-header">
        <div><p>Constructor con piezas reales</p><h1>Piping LEGO · imagen real</h1><span>Cada ficha conserva los píxeles originales de piping2.jpg.</span></div>
        <div className="photo-counter"><strong>{placed.size}/{photoPieces.length}</strong><small>Piezas colocadas</small></div>
      </header>
      <section className="photo-workspace">
        <aside className="photo-library">
          <div className="photo-library-head"><div><strong>Piezas recortadas</strong><small>Arrastra al plano</small></div><div><button onClick={solve}>Resolver</button><button onClick={reset}>Reiniciar</button></div></div>
          <div className="photo-grid">{photoPieces.map((piece) => <PhotoTile key={piece.id} piece={piece} sprite={sprites[piece.id]} disabled={placed.has(piece.id)}/>)}</div>
        </aside>
        <section className="photo-board-card">
          <div className={`photo-status ${wrong ? 'error' : magnetic ? 'ready' : ''}`}><span>{complete ? '✓ Imagen reconstruida exactamente' : magnetic ? '● Imán activo · suelta para encajar' : status}</span></div>
          <PhotoCanvas placed={placed} activeId={active?.id ?? null} magnetic={magnetic} wrong={wrong} canvasRef={canvasRef} sprites={sprites} tank={tank} onRemove={removePiece}/>
        </section>
      </section>
    </main>
    <DragOverlay>{active && <div className={`photo-overlay ${magnetic ? 'magnetic' : ''}`}><span className="transparent" style={{ backgroundImage: `url("${sprites[active.id] ?? ''}")`, aspectRatio: `${active.width}/${active.height}` }}/><small>{active.label}</small></div>}</DragOverlay>
  </DndContext>
}
