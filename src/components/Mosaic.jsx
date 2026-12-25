import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import styles from './Mosaic.module.css'
import { ALT, LAYOUTS } from '../data/mosaic'
import { play } from '../lib/sounds'

const small = (n) => `/images/mosaic/${n}.jpg`
const large = (n) => `/images/mosaic/full/${n}.jpg`

const layoutName = () => (window.innerWidth < 640 ? 'narrow' : window.innerWidth < 1100 ? 'medium' : 'wide')
const onResize = (update) => {
  window.addEventListener('resize', update)
  return () => window.removeEventListener('resize', update)
}

// Every photo, fitted together like a puzzle. None of them are cropped.
export default function Mosaic() {
  const layout = LAYOUTS[useSyncExternalStore(onResize, layoutName)]
  const board = useRef(null)
  const viewer = useRef(null)
  const [open, setOpen] = useState(null) // position of the enlarged photo in the layout

  // each piece drops into place as it scrolls into view
  useEffect(() => {
    const watch = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          e.target.dataset.placed = 'true'
          watch.unobserve(e.target)
        }),
      { rootMargin: '0px 0px -40px 0px' },
    )
    board.current.querySelectorAll('button').forEach((piece) => watch.observe(piece))
    return () => watch.disconnect()
  }, [layout])

  const step = useCallback(
    (by) => {
      play('tick')
      setOpen((i) => (i + by + layout.tiles.length) % layout.tiles.length)
    },
    [layout],
  )

  const show = (i) => {
    play('pop')
    setOpen(i)
    viewer.current.showModal()
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') step(1)
    if (e.key === 'ArrowLeft') step(-1)
  }

  const photo = open === null ? null : layout.tiles[open][0]

  return (
    <section className={styles.section} aria-label="Photo portfolio">
      <div ref={board} className={styles.board} style={{ aspectRatio: layout.ratio }}>
        {layout.tiles.map(([n, x, y, w, h], i) => (
          <button
            key={n}
            type="button"
            className={styles.piece}
            aria-label={`Enlarge: ${ALT[n]}`}
            onClick={() => show(i)}
            style={{
              left: `${x}%`,
              top: `${y}%`,
              width: `${w}%`,
              height: `${h}%`,
              '--dx': `${((i * 37) % 90) - 45}px`,
              '--turn': `${((i * 53) % 22) - 11}deg`,
              '--wait': `${(i % 6) * 70}ms`,
            }}
          >
            <img src={small(n)} alt="" loading="lazy" />
          </button>
        ))}
      </div>

      <dialog
        ref={viewer}
        className={styles.viewer}
        aria-label="Enlarged photo"
        onClose={() => setOpen(null)}
        onKeyDown={onKeyDown}
        onClick={(e) => e.target === e.currentTarget && viewer.current.close()}
      >
        {photo !== null && <img src={large(photo)} alt={ALT[photo]} />}
        <div className={styles.controls}>
          <button type="button" onClick={() => step(-1)} aria-label="Previous photo">←</button>
          <button type="button" onClick={() => viewer.current.close()} aria-label="Close">✕</button>
          <button type="button" onClick={() => step(1)} aria-label="Next photo">→</button>
        </div>
      </dialog>
    </section>
  )
}
