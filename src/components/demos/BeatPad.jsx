import { useEffect, useRef, useState } from 'react'
import { play } from '../../lib/sounds'
import styles from './demos.module.css'

const TEMPO = 95
const ROWS = [
  { sound: 'hat', label: 'Hat', start: [1, 1, 1, 1, 1, 1, 1, 1] },
  { sound: 'snare', label: 'Snare', start: [0, 0, 1, 0, 0, 0, 1, 0] },
  { sound: 'kick', label: 'Kick', start: [1, 0, 0, 0, 1, 1, 0, 0] },
]

export default function BeatPad({ muted }) {
  const [grid, setGrid] = useState(() => ROWS.map((r) => r.start.map(Boolean)))
  const [playing, setPlaying] = useState(false)
  const [step, setStep] = useState(-1)
  const gridRef = useRef(grid)

  useEffect(() => { gridRef.current = grid }, [grid])

  useEffect(() => {
    if (!playing) return
    let next = 0
    const tick = () => {
      setStep(next)
      gridRef.current.forEach((row, i) => { if (row[next]) play(ROWS[i].sound) })
      next = (next + 1) % 8
    }
    const id = setInterval(tick, 60000 / TEMPO / 2)
    return () => clearInterval(id)
  }, [playing])

  const toggleCell = (r, c) => {
    if (!grid[r][c]) play(ROWS[r].sound)
    setGrid(grid.map((row, i) => i === r ? row.map((on, j) => j === c ? !on : on) : row))
  }

  const togglePlay = () => {
    play('click')
    if (playing) setStep(-1)
    setPlaying(!playing)
  }

  return (
    <div>
      <div className={styles.pad}>
        {ROWS.map((row, r) => (
          <div key={row.sound} className={styles.padRow}>
            <span>{row.label}</span>
            {grid[r].map((on, c) => (
              <button
                key={c}
                type="button"
                className={`${styles.cell} ${on ? styles.cellOn : ''} ${step === c ? styles.cellNow : ''}`}
                onClick={() => toggleCell(r, c)}
                aria-pressed={on}
                aria-label={`${row.label}, step ${c + 1}`}
              />
            ))}
          </div>
        ))}
      </div>
      <button type="button" className={styles.button} onClick={togglePlay}>{playing ? 'Stop' : 'Play'}</button>
      <p className={styles.caption}>
        {muted ? 'Turn sound on to hear it.' : `Make your own loop at ${TEMPO} BPM.`}
      </p>
    </div>
  )
}
