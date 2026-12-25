import { useEffect, useState } from 'react'
import { play } from '../../lib/sounds'
import styles from './demos.module.css'

// Pet art is from the Okanegotchi project: strips of 32 x 32 frames
const PETS = ['gator', 'robot', 'duck']
const FRAMES = { idle: 4, eating: 6, traveling: 4, celebrate: 4 }
const GOAL = 100

export default function OkaPet() {
  const [pet, setPet] = useState('gator')
  const [action, setAction] = useState('idle')
  const [saved, setSaved] = useState(0)

  useEffect(() => {
    if (action === 'idle') return
    const timer = setTimeout(() => setAction('idle'), 2400)
    return () => clearTimeout(timer)
  }, [action])

  const act = (next, sound) => {
    play(sound)
    setAction(next)
  }

  const save = () => {
    if (saved >= GOAL) {
      play('click')
      setSaved(0)
      setAction('idle')
      return
    }
    act('celebrate', 'chime')
    setSaved(saved + 25)
  }

  const frames = FRAMES[action]

  return (
    <>
      <div className={styles.petPick}>
        {PETS.map((name) => (
          <button key={name} type="button" aria-pressed={pet === name} onClick={() => { play('tick'); setPet(name) }}>
            {name}
          </button>
        ))}
      </div>
      <div className={styles.petScreen}>
        <div
          key={`${pet}-${action}`}
          className={styles.sprite}
          role="img"
          aria-label={`${pet} ${action}`}
          style={{
            backgroundImage: `url(/images/oka/${pet}_${action}.png)`,
            backgroundSize: `${frames * 128}px 128px`,
            '--end': `${-frames * 128}px`,
            animationTimingFunction: `steps(${frames})`,
            animationDuration: `${frames * 0.18}s`,
          }}
        />
      </div>
      <div className={styles.goal}>
        <span style={{ width: `${(saved / GOAL) * 100}%` }} />
      </div>
      <p className={styles.status} aria-live="polite">
        {saved >= GOAL ? 'Goal reached!' : `$${saved} of $${GOAL} saved`}
      </p>
      <div className={styles.petActions}>
        <button type="button" className={styles.button} onClick={save}>{saved >= GOAL ? 'Start over' : 'Save $25'}</button>
        <button type="button" className={styles.button} onClick={() => act('eating', 'pop')}>Buy food</button>
        <button type="button" className={styles.button} onClick={() => act('traveling', 'bubble')}>Take a ride</button>
      </div>
      <p className={styles.caption}>A mini version with pretend money, using our pet art. Not the real app.</p>
    </>
  )
}
