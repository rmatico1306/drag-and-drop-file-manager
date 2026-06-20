import type { ChangeEvent } from 'react'
import type { Difficulty } from '../types'

type Props = {
  difficulty: Difficulty
  onDifficultyChange: (value: Difficulty) => void
  onImageChange: (event: ChangeEvent<HTMLInputElement>) => void
  onRestart: () => void
}

const levels: { value: Difficulty; label: string }[] = [
  { value: 3, label: 'Fácil · 3×3' },
  { value: 4, label: 'Medio · 4×4' },
  { value: 5, label: 'Difícil · 5×5' },
]

export function Controls({ difficulty, onDifficultyChange, onImageChange, onRestart }: Props) {
  return (
    <section className="controls" aria-label="Controles del juego">
      <label className="upload-button">
        <span>Subir imagen</span>
        <input type="file" accept="image/*" onChange={onImageChange} />
      </label>

      <label className="select-field">
        <span>Dificultad</span>
        <select value={difficulty} onChange={(e) => onDifficultyChange(Number(e.target.value) as Difficulty)}>
          {levels.map((level) => <option key={level.value} value={level.value}>{level.label}</option>)}
        </select>
      </label>

      <button className="restart-button" type="button" onClick={onRestart}>Reiniciar</button>
    </section>
  )
}
