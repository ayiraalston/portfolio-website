import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import BasketArt from '../components/BasketArt'
import BringSection from '../components/BringSection'
import HeroReel from '../components/HeroReel'
import { BRANDS } from '../data/brands'
import { createSlosh } from '../lib/slosh'
import { play, isMuted, setMuted } from '../lib/sounds'
import styles from './Ugc.module.css'

const motionQuery = '(prefers-reduced-motion: reduce)'
const subscribeMotion = (cb) => {
  const media = window.matchMedia(motionQuery)
  media.addEventListener('change', cb)
  return () => media.removeEventListener('change', cb)
}
const logo = (brand) => `/ugc/logos/${brand.id}.png`

function BrandCard({ brand, onClose }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      className={styles.card}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) ref.current.close() }}
      aria-labelledby="brand-card-name"
    >
      <div className={styles.cardBody}>
        <button type="button" className={styles.close} onClick={() => ref.current.close()} aria-label="Close">✕</button>
        <div className={styles.cardHead}>
          <img src={logo(brand)} alt="" />
          <h2 id="brand-card-name">{brand.name}</h2>
        </div>

        {brand.videos.length > 0 && (
          <div className={styles.videos}>
            {brand.videos.map((v, i) => (
              <video key={v.src} src={v.src} poster={v.poster} controls playsInline preload="none"
                aria-label={`${brand.name} video ${i + 1}`} />
            ))}
          </div>
        )}

        {brand.links.length > 0 && (
          <div className={styles.links}>
            {brand.links.map((l) => (
              <a key={l.url} href={l.url} target="_blank" rel="noreferrer">{l.label} ↗</a>
            ))}
          </div>
        )}
      </div>
    </dialog>
  )
}

export default function Ugc() {
  const [open, setOpen] = useState(null)
  const [muted, setMutedState] = useState(isMuted)
  const [holding, setHolding] = useState(false)
  const still = useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionQuery).matches)
  const basketRef = useRef(null)
  const workRef = useRef(null)
  const tileRefs = useRef([])
  const sim = useRef(null)
  const press = useRef(null)

  useLayoutEffect(() => {
    sim.current = createSlosh({
      basket: basketRef.current,
      tiles: tileRefs.current,
      specs: BRANDS,
      onBump: (speed) => play(speed > 600 ? 'clack' : 'tick'),
    })
    return () => sim.current.destroy()
  }, [])

  const onPointerDown = (e) => {
    if (still || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const tile = e.target.closest('[data-brand]')
    press.current = { x: e.clientX, y: e.clientY, at: e.timeStamp, id: tile?.dataset.brand, far: 0 }
    sim.current.grab(e.clientX, e.clientY)
    setHolding(true)
  }

  const onPointerMove = (e) => {
    const p = press.current
    if (!p) return
    p.far = Math.max(p.far, Math.hypot(e.clientX - p.x, e.clientY - p.y))
    sim.current.move(e.clientX, e.clientY)
  }

  const onPointerEnd = (e) => {
    const p = press.current
    if (!p) return
    press.current = null
    sim.current.release()
    setHolding(false)
    // A quick press that barely moved is a click on a logo, not a drag
    if (e.type === 'pointerup' && p.id && p.far < 8 && e.timeStamp - p.at < 500) {
      setOpen(BRANDS.find((b) => b.id === p.id))
    }
  }

  const toggleSound = () => {
    setMuted(!muted)
    setMutedState(!muted)
  }

  return (
    <main className={styles.page}>
      <div ref={workRef} className={styles.corners}>
        <span>Brands I’ve worked with</span>
        <span>Ayira Alston</span>
      </div>

      <h1 className={styles.title}><span>UGC</span> <span>Creator</span></h1>

      <div className={styles.stage}>
        <div
          ref={basketRef}
          className={`${styles.basket} ${holding ? styles.holding : ''} ${still ? styles.still : ''}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
        >
          <BasketArt className={styles.art} />
          {BRANDS.map((brand, i) => (
            <button
              key={brand.id}
              ref={(el) => { tileRefs.current[i] = el }}
              type="button"
              className={styles.tile}
              style={{ zIndex: BRANDS.length - i }}
              data-brand={brand.id}
              aria-label={`See my work with ${brand.name}`}
              // Mouse and touch clicks are handled above; this covers the keyboard
              onClick={(e) => { if (still || e.detail === 0) setOpen(brand) }}
            >
              <img src={logo(brand)} alt="" draggable="false" />
            </button>
          ))}
        </div>
      </div>

      <p className={styles.hint}>
        {still ? 'Pick a logo to see the work.' : 'Press, hold and swing the basket. Tap a logo to see the work.'}
      </p>
      <div className={styles.controls}>
        {!still && <button type="button" onClick={() => sim.current.shake()}>Shake</button>}
        <button type="button" onClick={toggleSound} aria-pressed={!muted}>
          Sound {muted ? 'off' : 'on'}
        </button>
      </div>

      <ul className={styles.list} aria-label="Brands I’ve worked with">
        {BRANDS.map((brand) => (
          <li key={brand.id}>
            <button type="button" onClick={() => setOpen(brand)}>{brand.name}</button>
          </li>
        ))}
      </ul>

      <div className={styles.hero}>
        <HeroReel
          still={still}
          suspended={Boolean(open)}
          onExplore={() => workRef.current.scrollIntoView({ behavior: still ? 'auto' : 'smooth' })}
        />
      </div>

      <div className={styles.bring}>
        <BringSection />
      </div>

      {open && <BrandCard key={open.id} brand={open} onClose={() => setOpen(null)} />}
    </main>
  )
}
