import { useState } from 'react'
import { play } from '../../lib/sounds'
import styles from './demos.module.css'

const FEATURES = [
  ['Smart Matching', "Answer a few questions and we'll find programs that fit your unique situation and needs."],
  ['Local Resources', 'Discover assistance programs and services right in your neighborhood.'],
  ['Step-by-Step Guidance', "We'll walk you through every step of the application process."],
  ['Privacy First', 'Your information is encrypted and secure. We never share your data.'],
]

export default function FeatureCards() {
  const [open, setOpen] = useState([])

  const toggle = (name) => {
    play('pop')
    setOpen((list) => list.includes(name) ? list.filter((n) => n !== name) : [...list, name])
  }

  return (
    <div>
      <div className={styles.cards}>
        {FEATURES.map(([name, text]) => {
          const flipped = open.includes(name)
          return (
            <button
              key={name}
              type="button"
              className={`${styles.card} ${flipped ? styles.flipped : ''}`}
              onClick={() => toggle(name)}
              aria-expanded={flipped}
            >
              {flipped ? <span className={styles.cardText}>{text}</span> : <span className={styles.cardName}>{name}</span>}
            </button>
          )
        })}
      </div>
      <p className={styles.caption}>Click a card to see what it does.</p>
    </div>
  )
}
