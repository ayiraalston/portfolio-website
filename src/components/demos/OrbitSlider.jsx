import { useEffect, useState } from 'react'
import { play } from '../../lib/sounds'
import styles from './demos.module.css'

// A loop out around the Moon and back. t runs from 0 to 100.
function point(t) {
  const a = (t / 100) * Math.PI * 2
  const reach = (1 - Math.cos(a)) / 2
  return [52 + reach * 312, 100 - Math.sin(a) * (22 + reach * 62)]
}

const TRAIL = Array.from({ length: 101 }, (_, t) => point(t).join(',')).join(' ')

function phase(t) {
  if (t < 15) return 'Leaving Earth'
  if (t < 42) return 'Heading to the Moon'
  if (t < 60) return 'Swinging around the far side'
  if (t < 92) return 'Coming home'
  return 'Back at Earth'
}

export default function OrbitSlider() {
  const [t, setT] = useState(0)
  const [flying, setFlying] = useState(false)
  const [x, y] = point(t)

  useEffect(() => {
    if (!flying) return
    const id = setInterval(() => setT((v) => Math.min(v + 1, 100)), 45)
    return () => clearInterval(id)
  }, [flying])

  const launch = () => {
    play('bubble')
    setT(0)
    setFlying(true)
  }

  return (
    <div>
      <svg viewBox="0 0 400 200" className={styles.space} role="img" aria-label={`Spacecraft: ${phase(t)}`}>
        <polyline points={TRAIL} fill="none" stroke="#F291BE" strokeWidth="2" strokeDasharray="5 6" />
        <circle cx="52" cy="100" r="26" fill="#5B8DEF" />
        <path d="M38 88q14-8 22 3t-4 16q-10 2-10-7t-8-12z" fill="#7BD389" />
        <circle cx="336" cy="100" r="15" fill="#D9D6CF" />
        <circle cx="331" cy="95" r="4" fill="#B9B5AC" />
        <circle cx={x} cy={y} r="8" fill="#F1FFC4" stroke="#141210" strokeWidth="2" />
      </svg>
      <input
        type="range"
        min="0"
        max="100"
        value={t}
        onChange={(e) => { setFlying(false); setT(Number(e.target.value)); play('tick') }}
        className={styles.range}
        aria-label="Move the spacecraft along its path"
      />
      <p className={styles.status}>{phase(t)}</p>
      <button type="button" className={styles.button} onClick={launch}>Launch</button>
      <p className={styles.caption}>Drag the slider or launch. An illustration, not flight data.</p>
    </div>
  )
}
