import { useLayoutEffect, useRef } from 'react'
import styles from './PosterText.module.css'

/**
 * Poster-style headline: every line is sized to fill the container width.
 *
 * lines: array of strings or { text, stretch }
 *   text    - string or JSX
 *   stretch - Archivo width axis, 62 (narrow) to 125 (wide)
 */
export default function PosterText({ lines, as: Tag = 'h2', className = '' }) {
  const ref = useRef(null)

  // Runs after every render, so new lines are always refitted.
  useLayoutEffect(() => {
    const root = ref.current
    let active = true
    let lastWidth = 0

    const fit = () => {
      if (!active) return
      const available = root.clientWidth
      if (!available) return
      lastWidth = available
      for (const line of root.children) {
        const text = line.firstElementChild
        line.style.fontSize = '100px'
        const natural = text.getBoundingClientRect().width
        // Shave a hair off so sub-pixel rounding can't cause overflow
        if (natural) line.style.fontSize = `${(available / natural) * 99.7}px`
      }
    }

    fit()

    const observer = new ResizeObserver(() => {
      if (root.clientWidth !== lastWidth) fit()
    })
    observer.observe(root)
    document.fonts.ready.then(fit)
    document.fonts.addEventListener('loadingdone', fit)

    return () => {
      active = false
      observer.disconnect()
      document.fonts.removeEventListener('loadingdone', fit)
    }
  })

  return (
    <Tag ref={ref} className={`${styles.poster} ${className}`}>
      {lines.map((line, i) => {
        const { text, stretch = 75 } = typeof line === 'string' ? { text: line } : line
        return (
          <span key={i} className={styles.line} style={{ fontStretch: `${stretch}%` }}>
            <span className={styles.text}>{text}</span>{' '}
          </span>
        )
      })}
    </Tag>
  )
}
