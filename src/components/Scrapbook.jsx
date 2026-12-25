import { useEffect, useRef } from 'react'
import { play } from '../lib/sounds'
import styles from './Scrapbook.module.css'

const PHOTOS_PER_PAGE = 10

// Checkerboard squares that hold photos, as [row, column]. The bottom right
// square is always the other colour, which leaves it free for the arrow.
const checker = (rows, cols) =>
  Array.from({ length: rows * cols }, (_, i) => [Math.floor(i / cols), i % cols])
    .filter(([r, c]) => (r + c) % 2 === 0)

const SQUARES = checker(5, 4)

export default function Scrapbook({ places, page, onTurn, reduced }) {
  const book = useRef(null)
  const turned = useRef(false)
  const place = places[page]
  const next = places[(page + 1) % places.length]

  // after the arrow is used, bring the top of the new page into view
  useEffect(() => {
    if (!turned.current) return
    turned.current = false
    book.current.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' })
  }, [page, reduced])

  const turn = () => {
    turned.current = true
    play('clack')
    onTurn((page + 1) % places.length)
  }

  return (
    <section ref={book} className={styles.book} aria-label={`Scrapbook: ${place.country}`}>
      <div key={place.id} className={styles.page}>
        <header className={styles.head}>
          <h2>{place.country}<span>.</span></h2>
        </header>

        <div className={styles.grid}>
          {Array.from({ length: PHOTOS_PER_PAGE }, (_, i) => {
            const photo = place.photos[i]
            const [r, c] = SQUARES[i]
            return (
              <figure
                key={i}
                className={styles.slot}
                style={{ gridArea: `${r + 1} / ${c + 1}` }}
              >
                {photo
                  ? <img src={photo.src} alt={photo.alt} loading="lazy" />
                  : <span className={styles.empty}>{place.photos.length === 0 && `Photo ${i + 1}`}</span>}
                {photo?.caption && <figcaption>{photo.caption}</figcaption>}
              </figure>
            )
          })}

          <button type="button" className={styles.next} onClick={turn} aria-label={`Next: photos from ${next.country}`}>
            <svg viewBox="0 0 48 32" aria-hidden="true">
              <path d="M2 16 H42 M29 3 L43 16 L29 29" />
            </svg>
            <span>{next.country}</span>
          </button>
        </div>

        <p className={styles.number}>{page + 1} / {places.length}</p>
      </div>
    </section>
  )
}
