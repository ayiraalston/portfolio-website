import { useEffect, useRef, useState } from 'react'
import { REELS } from '../data/reels'
import { play } from '../lib/sounds'
import TypedQuote from './TypedQuote'
import styles from './ReelsSection.module.css'

export default function ReelsSection({ reduced }) {
  const feed = useRef(null)
  const videos = useRef([])
  const [current, setCurrent] = useState(0)
  const [visible, setVisible] = useState(false) // is the current reel on screen
  const [muted, setMuted] = useState(true)
  const [paused, setPaused] = useState(reduced)

  // Which reel is in view, counting both the feed's scroll and the page's
  useEffect(() => {
    const ratios = REELS.map(() => 0)
    const watch = new IntersectionObserver((entries) => {
      entries.forEach((e) => { ratios[videos.current.indexOf(e.target)] = e.intersectionRatio })
      const best = ratios.indexOf(Math.max(...ratios))
      setVisible(ratios[best] >= 0.6)
      if (ratios[best] >= 0.6) setCurrent(best)
    }, { threshold: [0, 0.3, 0.6, 0.9] })
    videos.current.forEach((v) => watch.observe(v))
    return () => watch.disconnect()
  }, [])

  // Only the reel on screen plays
  useEffect(() => {
    videos.current.forEach((video, i) => {
      video.muted = muted
      if (i === current && visible && !paused) video.play().catch(() => {})
      else video.pause()
    })
  }, [current, visible, muted, paused])

  const go = (by) => {
    const to = Math.min(REELS.length - 1, Math.max(0, current + by))
    play('tick')
    feed.current.scrollTo({ top: to * feed.current.clientHeight, behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <section className={styles.section} aria-label="Reels from my travels">
      <TypedQuote reduced={reduced} />

      <div className={styles.reels}>
        <div className={styles.phone}>
          <div ref={feed} className={styles.feed} tabIndex={0} aria-label="Scroll to see more reels">
            {REELS.map((reel, i) => (
              <div key={reel.name} className={styles.slide} style={{ '--poster': `url(${reel.poster})` }}>
                <video
                  ref={(el) => { videos.current[i] = el }}
                  src={reel.src}
                  poster={reel.poster}
                  loop
                  muted
                  playsInline
                  preload="none"
                  aria-label={`Reel from ${reel.place}`}
                  onClick={() => setPaused((p) => !p)}
                />
                <p>{reel.place}</p>
              </div>
            ))}
          </div>
          {paused && <span className={styles.paused} aria-hidden="true">▶</span>}
        </div>

        <div className={styles.controls}>
          <button type="button" onClick={() => go(-1)} disabled={current === 0} aria-label="Previous reel">↑</button>
          <button type="button" onClick={() => go(1)} disabled={current === REELS.length - 1} aria-label="Next reel">↓</button>
          <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play' : 'Pause'}>{paused ? '▶' : '❚❚'}</button>
          <button type="button" onClick={() => setMuted((m) => !m)} aria-label={muted ? 'Turn sound on' : 'Turn sound off'}>{muted ? '🔇' : '🔊'}</button>
          <span>{current + 1}/{REELS.length}</span>
        </div>
      </div>
    </section>
  )
}
