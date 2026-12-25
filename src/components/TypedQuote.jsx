import { useEffect, useRef, useState } from 'react'
import styles from './ReelsSection.module.css'

// One entry per line; words on the same line are pushed to both edges
const LINES = ['life is', 'too short', 'and the', 'world is', 'too wide']
const QUOTE = LINES.join(' ')
const TOTAL = LINES.join('').replaceAll(' ', '').length
const STEP = 110 // ms per letter
const REST = 5000 // how long the finished quote stays before retyping

export default function TypedQuote({ reduced }) {
  const box = useRef(null)
  const [seen, setSeen] = useState(false)
  const [typed, setTyped] = useState(0)

  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.3 })
    watch.observe(box.current)
    return () => watch.disconnect()
  }, [])

  useEffect(() => {
    if (!seen || reduced) return
    const wait = typed === TOTAL ? REST : typed === 0 ? 500 : STEP
    const timer = setTimeout(() => setTyped(typed === TOTAL ? 0 : typed + 1), wait)
    return () => clearTimeout(timer)
  }, [seen, reduced, typed])

  const shown = reduced ? TOTAL : typed
  // every letter is always laid out, so nothing shifts while typing
  const lines = LINES.map((line, l) => {
    const before = LINES.slice(0, l).join('').replaceAll(' ', '').length
    const words = line.split(' ')
    return words.map((word, w) => {
      const start = before + words.slice(0, w).join('').length
      return [...word].map((letter, i) => {
        const n = start + i
        const cursor = !reduced && n === Math.max(shown - 1, 0)
        return (
          <span key={n} className={[n < shown ? '' : styles.untyped, cursor ? styles.cursor : ''].join(' ')}>
            {letter}
          </span>
        )
      })
    })
  })

  return (
    <blockquote ref={box} className={styles.quote}>
      <p className={styles.spoken}>{QUOTE}</p>
      <div className={styles.lines} aria-hidden="true">
        {lines.map((words, l) => (
          <div key={LINES[l]}>
            {words.map((word, w) => <span key={w}>{w > 0 && ' '}{word}</span>)}
          </div>
        ))}
      </div>
    </blockquote>
  )
}
