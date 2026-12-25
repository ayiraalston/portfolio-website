import { Fragment, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import ReelsSection from '../components/ReelsSection'
import Scrapbook from '../components/Scrapbook'
import { PLACES } from '../data/places'
import { createGlobe } from '../lib/globe'
import { play } from '../lib/sounds'
import styles from './StudyAbroad.module.css'

const motionQuery = '(prefers-reduced-motion: reduce)'
const subscribeMotion = (cb) => {
  const media = window.matchMedia(motionQuery)
  media.addEventListener('change', cb)
  return () => media.removeEventListener('change', cb)
}

function PushPin({ id }) {
  return (
    <svg viewBox="0 0 44 60" width="44" height="60" aria-hidden="true">
      <defs>
        <radialGradient id={`head-${id}`} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#ffd3e8" />
          <stop offset="0.4" stopColor="#ff4f9f" />
          <stop offset="1" stopColor="#a30050" />
        </radialGradient>
      </defs>
      <ellipse cx="25" cy="58" rx="8" ry="2.5" fill="#5a0a35" opacity="0.3" />
      <path d="M20.5 34 H23.5 L22 59 Z" fill="#8d8792" />
      <path d="M13 36 Q22 27 31 36 Q22 42 13 36 Z" fill="#c4006a" />
      <path d="M17 22 H27 L29 34 H15 Z" fill="#e5007d" />
      <circle cx="22" cy="15" r="13" fill={`url(#head-${id})`} />
      <ellipse cx="17" cy="10" rx="4" ry="2.6" fill="#fff" opacity="0.8" transform="rotate(-35 17 10)" />
    </svg>
  )
}

function PlaceCard({ place, number, onStep, onClose }) {
  const heading = useRef(null)
  const empty = !place.story && !place.memory

  useEffect(() => { heading.current.focus({ preventScroll: true }) }, [place.id])

  return (
    <aside className={styles.card} aria-labelledby="place-name">
      <button type="button" className={styles.close} onClick={onClose} aria-label="Close">✕</button>
      <p className={styles.country}>{place.country}</p>
      <h2 id="place-name" ref={heading} tabIndex={-1} className={place.stops && styles.stops}>
        {place.stops
          ? place.stops.map((stop, i) => (
              <Fragment key={stop}><span>{stop}{i < place.stops.length - 1 && ' ·'}</span> </Fragment>
            ))
          : place.city}
      </h2>
      {(place.dates || place.program) && (
        <p className={styles.meta}>{[place.program, place.dates].filter(Boolean).join(' · ')}</p>
      )}

      {place.story && <p>{place.story}</p>}
      {place.memory && (
        <div className={styles.memory}>
          <strong>Favorite memory</strong>
          <p>{place.memory}</p>
        </div>
      )}
      {empty && <p>Photos and stories coming soon.</p>}

      <div className={styles.arrows}>
        <button type="button" onClick={() => onStep(-1)} aria-label="Previous place">←</button>
        <span>{number} of {PLACES.length}</span>
        <button type="button" onClick={() => onStep(1)} aria-label="Next place">→</button>
      </div>
    </aside>
  )
}

export default function StudyAbroad() {
  const reduced = useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionQuery).matches)
  const [open, setOpen] = useState(null) // index of the place whose card is showing
  const [failed, setFailed] = useState(false)
  const [page, setPage] = useState(0) // which trip the scrapbook shows
  const canvasRef = useRef(null)
  const stageRef = useRef(null)
  const pinRefs = useRef([])
  const globe = useRef(null)
  const opener = useRef(null)

  useEffect(() => {
    globe.current = createGlobe(canvasRef.current, {
      places: PLACES,
      reduced,
      onFrame: (spots) => spots.forEach((spot, i) => {
        const pin = pinRefs.current[i]
        pin.style.transform = `translate(${spot.x}px, ${spot.y}px)`
        pin.style.setProperty('--tilt', `${spot.tilt}deg`)
        pin.style.visibility = spot.front ? 'visible' : 'hidden'
      }),
    })
    if (!globe.current) setFailed(true)
    return () => globe.current?.destroy()
  }, [reduced])

  // Stop the spin while a card is up, and make room for it on wide screens
  useEffect(() => {
    globe.current?.hold(open !== null)
    globe.current?.setShift(open !== null && window.innerWidth > 860 ? 0.18 : 0)
  }, [open])

  const show = (index) => {
    if (open === null) opener.current = document.activeElement
    play('pop')
    setOpen(index)
    setPage(index)
    globe.current?.flyTo(PLACES[index])
    stageRef.current.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' })
  }

  const close = () => {
    setOpen(null)
    opener.current?.focus({ preventScroll: true })
  }

  const step = (by) => show((open + by + PLACES.length) % PLACES.length)

  useEffect(() => {
    if (open === null) return
    const onKey = (e) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const onKeyDown = (e) => {
    const moves = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }
    if (!moves[e.key]) return
    e.preventDefault()
    globe.current?.nudge(...moves[e.key])
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Study Abroad</h1>
      <p className={styles.hint}>Spin the globe and tap a pin.</p>

      <div ref={stageRef} className={styles.stage}>
        {failed ? (
          <img className={styles.still} src="/globe/still.png" alt="A pink and silver globe" />
        ) : (
          <>
            <canvas
              ref={canvasRef}
              className={styles.canvas}
              tabIndex={0}
              role="img"
              aria-label="Spinning globe. Use the arrow keys to turn it."
              onKeyDown={onKeyDown}
              onPointerDown={(e) => {
                if (e.button !== 0) return
                e.currentTarget.setPointerCapture(e.pointerId)
                globe.current?.down(e.clientX, e.clientY)
              }}
              onPointerMove={(e) => globe.current?.move(e.clientX, e.clientY)}
              onPointerUp={() => globe.current?.up()}
              onPointerCancel={() => globe.current?.up()}
            />
            {PLACES.map((place, i) => (
              <div key={place.id} ref={(el) => { pinRefs.current[i] = el }} className={styles.spot}>
                <button
                  type="button"
                  className={`${styles.pin} ${open === i ? styles.picked : ''}`}
                  onClick={() => show(i)}
                  onPointerEnter={() => globe.current?.hold(true)}
                  onPointerLeave={() => globe.current?.hold(open !== null)}
                  aria-label={`${place.city}, ${place.country}`}
                >
                  <PushPin id={place.id} />
                  <span className={styles.tip}>{place.city}</span>
                </button>
              </div>
            ))}
            <div className={styles.zoom}>
              <button type="button" onClick={() => globe.current?.zoom(1.25)} aria-label="Zoom in">+</button>
              <button type="button" onClick={() => globe.current?.zoom(0.8)} aria-label="Zoom out">−</button>
            </div>
          </>
        )}

        {open !== null && (
          <PlaceCard key={PLACES[open].id} place={PLACES[open]} number={open + 1} onStep={step} onClose={close} />
        )}
      </div>

      <ul className={styles.list} aria-label="Places I’ve studied">
        {PLACES.map((place, i) => (
          <li key={place.id}>
            <button type="button" onClick={() => show(i)} aria-pressed={open === i}>
              {place.city}, {place.country}
            </button>
          </li>
        ))}
      </ul>

      <Scrapbook places={PLACES} page={page} onTurn={(i) => { setOpen(null); setPage(i) }} reduced={reduced} />

      <ReelsSection reduced={reduced} />
    </main>
  )
}
