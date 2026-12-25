import { useState } from 'react'
import { play } from '../../lib/sounds'
import styles from './demos.module.css'

const GAME = '/games/pitaya.html'

export default function PitayaGame() {
  // The game only loads once someone asks for it
  const [playing, setPlaying] = useState(false)

  return (
    <>
      {playing ? (
        <iframe className={styles.game} src={GAME} title="Pitaya interactive story game" onLoad={(e) => e.target.focus()} />
      ) : (
        <div className={styles.gameStart}>
          <p>Choose Lia or José and try to reach the interview.</p>
          <button type="button" className={styles.button} onClick={() => { play('chime'); setPlaying(true) }}>
            ▶ Play the game
          </button>
        </div>
      )}
      <p className={styles.caption}>
        <a href={GAME} target="_blank" rel="noopener noreferrer">Open the game full screen ↗</a>
      </p>
    </>
  )
}
