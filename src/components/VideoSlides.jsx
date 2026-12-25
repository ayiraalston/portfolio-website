import { useEffect, useRef, useState } from 'react'
import styles from './VideoSlides.module.css'
import { VIDEOS } from '../data/videos'
import { play } from '../lib/sounds'

const INSTAGRAM = 'https://www.instagram.com'

export default function VideoSlides() {
  const section = useRef(null)
  const frame = useRef(null)
  const [index, setIndex] = useState(0)
  const [near, setNear] = useState(false)
  const [height, setHeight] = useState(658)
  const clip = VIDEOS[index]

  // Instagram's player is only loaded once the section is close to the screen
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setNear(true)
    }, { rootMargin: '300px' })
    watch.observe(section.current)
    return () => watch.disconnect()
  }, [])

  // the player reports how tall it needs to be
  useEffect(() => {
    const resize = (event) => {
      if (event.origin !== INSTAGRAM || event.source !== frame.current?.contentWindow) return
      try {
        const message = typeof event.data === 'string' ? JSON.parse(event.data) : event.data
        if (message.type === 'MEASURE' && message.details.height) setHeight(message.details.height)
      } catch {
        // not a size message
      }
    }
    window.addEventListener('message', resize)
    return () => window.removeEventListener('message', resize)
  }, [])

  const go = (by) => {
    play('tick')
    setIndex((i) => (i + by + VIDEOS.length) % VIDEOS.length)
  }

  return (
    <section ref={section} className={styles.section} aria-label="Modeling videos">
      <h2 className={styles.title}>In motion</h2>
      <div className={styles.controls}>
        <button type="button" className={styles.round} onClick={() => go(-1)} aria-label="Previous video">←</button>
        <p className={styles.count} aria-live="polite">{index + 1} / {VIDEOS.length}</p>
        <button type="button" className={styles.round} onClick={() => go(1)} aria-label="Next video">→</button>
      </div>
      <div className={styles.player} style={clip.file ? undefined : { height }}>
        {near && clip.file && (
          <video
            key={clip.id}
            src={clip.file}
            poster={clip.poster}
            aria-label={clip.label}
            autoPlay
            muted
            loop
            playsInline
            controls
          />
        )}
        {near && !clip.file && (
          // a new frame per reel, so the last one stops playing
          <iframe
            key={clip.id}
            ref={frame}
            src={`${INSTAGRAM}/reel/${clip.id}/embed/?cr=1&v=14&rd=${encodeURIComponent(window.location.origin)}`}
            title={`Instagram reel: ${clip.label}`}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
          />
        )}
      </div>
    </section>
  )
}
