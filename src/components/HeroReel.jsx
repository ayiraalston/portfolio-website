import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { isMuted } from '../lib/sounds'
import styles from './HeroReel.module.css'

// The clip opens with its own "Gifted By Tory Burch" title, so our words wait for it to leave
const TITLE_ENDS = 5.1 // seconds
const FILES = '/ugc/video/tory-burch'

// Tall screens get the original upright video; everything else gets the widened version
const tallQuery = '(max-aspect-ratio: 3/4)'
const subscribeTall = (cb) => {
  const media = window.matchMedia(tallQuery)
  media.addEventListener('change', cb)
  return () => media.removeEventListener('change', cb)
}

export default function HeroReel({ still, suspended, onExplore }) {
  const [choice, setChoice] = useState(null) // the visitor's play / pause pick
  const [onScreen, setOnScreen] = useState(false)
  const [sound, setSound] = useState(() => !isMuted()) // does the visitor want the music?
  const [blocked, setBlocked] = useState(false) // did the browser refuse to start it with sound?
  const [started, setStarted] = useState(false)
  const [pastTitle, setPastTitle] = useState(false)
  const tall = useSyncExternalStore(subscribeTall, () => window.matchMedia(tallQuery).matches)
  const boxRef = useRef(null)
  const videoRef = useRef(null)

  // With reduced motion, nothing moves until the visitor presses play
  const paused = choice ?? still
  const playing = !paused && !suspended && onScreen
  const showText = pastTitle || (paused && !started)
  const audible = sound && !blocked

  const src = tall ? `${FILES}.mp4` : `${FILES}-wide.mp4`
  const poster = tall
    ? `${FILES}${still ? '-still' : ''}.jpg`
    : `${FILES}-wide${still ? '' : '-start'}.jpg`

  useEffect(() => {
    // Half of it has to be showing, so the music doesn't start while it's only peeking in
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.intersectionRatio >= 0.5), { threshold: 0.5 })
    observer.observe(boxRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!playing) {
      video.pause()
      return
    }
    const giveUp = (err) => { if (err.name === 'NotAllowedError') setChoice(true) }
    video.muted = !sound
    video.play()
      .then(() => { if (sound) setBlocked(false) })
      .catch((err) => {
        // Browsers can refuse sound until the visitor has clicked something: play silently instead
        if (err.name !== 'NotAllowedError' || video.muted) return giveUp(err)
        setBlocked(true)
        video.muted = true
        video.play().catch(giveUp)
      })
  }, [playing, sound, src])

  const toggleSound = () => {
    const next = !audible
    // Set it here, inside the click, so the browser allows it
    videoRef.current.muted = !next
    setSound(next)
    setBlocked(false)
  }

  return (
    <section ref={boxRef} className={styles.reel} aria-label="Tory Burch highlight">
      <video
        key={src}
        ref={videoRef}
        className={styles.video}
        src={src}
        poster={poster}
        loop
        playsInline
        preload={still ? 'none' : 'metadata'}
        aria-label="Tory Burch video"
        onPlaying={() => setStarted(true)}
        onTimeUpdate={(e) => {
          const v = e.currentTarget
          setPastTitle(v.currentTime >= TITLE_ENDS && v.currentTime < v.duration - 0.3)
        }}
      />

      <button
        type="button"
        className={`${styles.explore} ${showText ? styles.shown : ''}`}
        onClick={onExplore}
      >
        Explore my work.
      </button>

      <div className={styles.controls}>
        <button type="button" className={styles.toggle} onClick={toggleSound} aria-pressed={audible}>
          {audible ? '🔊 Music on' : '🔇 Tap for music'}
        </button>
        <button type="button" className={styles.toggle} onClick={() => setChoice(!paused)}>
          {paused ? '▶ Play' : '❚❚ Pause'}
        </button>
      </div>
    </section>
  )
}
