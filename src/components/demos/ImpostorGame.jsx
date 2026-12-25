import { useState } from 'react'
import { play } from '../../lib/sounds'
import styles from './demos.module.css'

// A made-up brand and made-up accounts, just to show the kind of tricks impostors use
const ACCOUNTS = [
  { handle: 'petalpop.support_', fake: true, why: 'It adds "support" and an underscore to look official.' },
  { handle: 'peta1pop', fake: true, why: 'A number 1 is standing in for the letter l.' },
  { handle: 'petalpop', fake: false, why: 'This matches the official name exactly.' },
  { handle: 'petalpopp', fake: true, why: 'There is one extra p at the end.' },
]

export default function ImpostorGame() {
  const [index, setIndex] = useState(0)
  const [guess, setGuess] = useState(null)
  const [score, setScore] = useState(0)
  const account = ACCOUNTS[index]
  const answered = guess !== null
  const last = index === ACCOUNTS.length - 1

  const answer = (saysFake) => {
    const right = saysFake === account.fake
    play(right ? 'chime' : 'buzz')
    setGuess(saysFake)
    if (right) setScore(score + 1)
  }

  const next = () => {
    play('click')
    setGuess(null)
    if (last) {
      setIndex(0)
      setScore(0)
    } else {
      setIndex(index + 1)
    }
  }

  return (
    <>
      <p className={styles.caption}>The official account is <b>@petalpop</b>. Is this one real?</p>
      <p className={styles.handle}>@{account.handle}</p>
      <div className={styles.answers}>
        {answered ? (
          <button type="button" className={styles.button} onClick={next}>{last ? 'Play again' : 'Next'}</button>
        ) : (
          <>
            <button type="button" className={styles.button} onClick={() => answer(false)}>Real</button>
            <button type="button" className={styles.button} onClick={() => answer(true)}>Impostor</button>
          </>
        )}
      </div>
      <p className={styles.status} aria-live="polite">
        {answered && (guess === account.fake ? 'Correct!' : 'Not quite.')}
      </p>
      {answered && <p className={styles.caption}>{account.why}{last && ` You scored ${score} of ${ACCOUNTS.length}.`}</p>}
      <p className={styles.caption}>A quick game with made-up accounts, not the real detector.</p>
    </>
  )
}
