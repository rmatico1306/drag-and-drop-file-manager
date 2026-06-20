import { useEffect, useMemo, useState, type ChangeEvent } from 'react'
import { Controls } from './components/Controls'
import { PuzzleBoard } from './components/PuzzleBoard'
import { Stats } from './components/Stats'
import type { Difficulty } from './types'
import { PhotoPipingModule as PipingModule } from './piping/PhotoPipingModule'
import './piping/piping.css'
import './piping/photo-piping.css'

const defaultImage = new URL('../ilustracion-pajaro.avif', import.meta.url).href

function shuffledPieces(size: number) {
  const values = Array.from({ length: size * size }, (_, index) => index)
  do {
    for (let index = values.length - 1; index > 0; index--) {
      const random = Math.floor(Math.random() * (index + 1))
      ;[values[index], values[random]] = [values[random], values[index]]
    }
  } while (values.every((piece, index) => piece === index))
  return values
}

function PuzzleModule() {
  const [difficulty, setDifficulty] = useState<Difficulty>(3)
  const [imageUrl, setImageUrl] = useState(defaultImage)
  const [pieces, setPieces] = useState(() => shuffledPieces(3))
  const [moves, setMoves] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [started, setStarted] = useState(false)

  const completed = useMemo(() => pieces.every((piece, index) => piece === index), [pieces])

  useEffect(() => {
    if (!started || completed) return
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000)
    return () => window.clearInterval(timer)
  }, [started, completed])

  const restart = (size = difficulty) => {
    setPieces(shuffledPieces(size))
    setMoves(0)
    setSeconds(0)
    setStarted(false)
  }

  const changeDifficulty = (value: Difficulty) => {
    setDifficulty(value)
    restart(value)
  }

  const changeImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (imageUrl.startsWith('blob:')) URL.revokeObjectURL(imageUrl)
    setImageUrl(URL.createObjectURL(file))
    restart()
  }

  const swapPieces = (from: number, to: number) => {
    setPieces((current) => {
      const next = [...current]
      ;[next[from], next[to]] = [next[to], next[from]]
      return next
    })
    setMoves((value) => value + 1)
    setStarted(true)
  }

  return (
    <main className="app-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">Arrastra, suelta, resuelve</p>
          <h1>Rompecabezas visual</h1>
        </div>
        <Stats moves={moves} seconds={seconds} />
      </header>

      <Controls
        difficulty={difficulty}
        onDifficultyChange={changeDifficulty}
        onImageChange={changeImage}
        onRestart={() => restart()}
      />

      <section className="game-layout">
        <aside className="reference-card">
          <div className="section-heading"><span>Referencia</span><small>Imagen original</small></div>
          <img src={imageUrl} alt="Referencia del rompecabezas" />
        </aside>

        <section className="board-card">
          <div className="section-heading"><span>Tu tablero</span><small>{difficulty * difficulty} piezas</small></div>
          <PuzzleBoard pieces={pieces} gridSize={difficulty} imageUrl={imageUrl} onSwap={swapPieces} />
        </section>
      </section>

      {completed && (
        <div className="completion-backdrop" role="dialog" aria-modal="true" aria-labelledby="completion-title">
          <div className="completion-card">
            <span className="celebration">✦</span>
            <h2 id="completion-title">¡Rompecabezas completado!</h2>
            <p>Lo resolviste en {moves} movimientos y {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}.</p>
            <button type="button" onClick={() => restart()}>Jugar otra vez</button>
          </div>
        </div>
      )}
    </main>
  )
}

export default function App() {
  const [module, setModule] = useState<'puzzle' | 'piping'>('piping')
  return (
    <>
      <nav className="module-nav" aria-label="Módulos disponibles">
        <strong>Laboratorio drag & drop</strong>
        <div>
          <button className={module === 'piping' ? 'active' : ''} onClick={() => setModule('piping')}>Tuberías LEGO</button>
          <button className={module === 'puzzle' ? 'active' : ''} onClick={() => setModule('puzzle')}>Rompecabezas</button>
        </div>
      </nav>
      {module === 'piping' ? <PipingModule /> : <PuzzleModule />}
    </>
  )
}
