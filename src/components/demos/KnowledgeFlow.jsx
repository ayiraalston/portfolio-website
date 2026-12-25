import { useEffect, useRef, useState } from 'react'
import { play } from '../../lib/sounds'
import styles from './demos.module.css'

const STEPS = ['You ask a question', 'Local MCP server', 'Knowledge base', 'Answer']

export default function KnowledgeFlow() {
  const [active, setActive] = useState(-1)
  const timers = useRef([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const run = () => {
    timers.current.forEach(clearTimeout)
    setActive(0)
    play('click')
    timers.current = STEPS.slice(1).map((_, i) =>
      setTimeout(() => {
        setActive(i + 1)
        play(i + 1 === STEPS.length - 1 ? 'chime' : 'bubble')
      }, (i + 1) * 650)
    )
  }

  return (
    <div>
      <ol className={styles.flow}>
        {STEPS.map((step, i) => (
          <li key={step} className={i <= active ? styles.lit : ''}>{step}</li>
        ))}
      </ol>
      <button type="button" className={styles.button} onClick={run}>Run a sample query</button>
      <p className={styles.caption}>A simplified illustration of how it works.</p>
    </div>
  )
}
