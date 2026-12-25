import { useEffect, useRef, useState } from 'react'
import styles from './ContactSheet.module.css'
import { TITLE_PATH, TITLE_VIEWBOX } from '../data/titlePath'

const PHOTOS = [
  'Looking up with lips pursed, hand under chin',
  'Glancing over one shoulder',
  'Smiling with a finger to her lip',
  'Fingers spread near parted lips',
  'Big smile with head tilted',
  'Blowing a kiss',
  'Hand behind her ear, looking at the camera',
  'Looking off to the side',
  'Head tilted, looking straight ahead',
].map((alt, i) => ({ src: `/images/model/${i + 1}.jpg`, alt }))

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function ContactSheet() {
  const section = useRef(null)
  const [tick, setTick] = useState(0)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting))
    watch.observe(section.current)
    return () => watch.disconnect()
  }, [])

  // every square moves on to its next photo once a second
  useEffect(() => {
    if (reducedMotion() || !seen) return
    const timer = setInterval(() => setTick((t) => t + 1), 1000)
    return () => clearInterval(timer)
  }, [seen])

  return (
    <section ref={section} className={styles.section} aria-label="Headshots">
      <div className={styles.overlay}>
        <h2 className={styles.title} aria-label="My Modeling Portfolio">
          <svg viewBox={TITLE_VIEWBOX} aria-hidden="true">
            <path className={styles.glass} d={TITLE_PATH} />
          </svg>
        </h2>
      </div>
      <div className={styles.grid}>
        {PHOTOS.map((_, square) => {
          // steps of 4 visit all nine photos, and no two squares ever match
          const current = (square + tick * 4) % PHOTOS.length
          return (
            <div key={square} className={styles.square}>
              {PHOTOS.map((photo, i) => (
                <img
                  key={photo.src}
                  src={photo.src}
                  alt={i === current ? photo.alt : ''}
                  className={i === current ? styles.on : undefined}
                />
              ))}
            </div>
          )
        })}
      </div>
    </section>
  )
}
