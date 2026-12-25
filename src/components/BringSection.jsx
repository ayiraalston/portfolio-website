import { useEffect, useRef, useState } from 'react'
import styles from './BringSection.module.css'

const POINTS = ['Vibrant ideas', 'Detailed Storytelling', 'Adaptability to Company Image']

// Original drawing of an open mailer box
function MailerBox() {
  return (
    <svg className={styles.art} viewBox="0 0 640 700" aria-hidden="true">
      <defs>
        <pattern id="corrugation" width="9" height="10" patternUnits="userSpaceOnUse">
          <rect width="3" height="10" fill="#fff" opacity="0.07" />
        </pattern>
        <clipPath id="boxFloor">
          <rect x="118" y="394" width="404" height="262" rx="4" />
        </clipPath>
      </defs>

      {/* Open lid: tab, side flaps, then the panel */}
      <path d="M264 66 L272 14 H368 L376 66 Z" fill="#a8506b" />
      <path d="M112 66 H66 Q42 68 42 94 V342 L112 366 Z" fill="#b76481" />
      <path d="M528 66 H574 Q598 68 598 94 V342 L528 366 Z" fill="#bd6a87" />
      <rect x="112" y="62" width="416" height="312" fill="#d9819d" />
      <rect x="42" y="66" width="556" height="300" fill="url(#corrugation)" />

      {/* Tray */}
      <rect x="100" y="372" width="440" height="308" rx="8" fill="#7c1f33" />
      <rect x="118" y="394" width="404" height="262" rx="4" fill="#952c42" />
      <g clipPath="url(#boxFloor)" fill="none" stroke="#df8ca6" strokeLinecap="round">
        <path d="M90 450 C190 380 260 520 360 454 S500 380 560 430" strokeWidth="34" />
        <path d="M90 540 C190 470 260 610 360 544 S500 470 560 520" strokeWidth="46" />
        <path d="M90 632 C190 562 260 702 360 636 S500 562 560 612" strokeWidth="30" />
      </g>
      <rect x="118" y="394" width="404" height="16" fill="#3d0b17" opacity="0.28" />
      <rect x="100" y="372" width="440" height="16" fill="#a8405a" />
      <rect x="104" y="662" width="432" height="20" rx="5" fill="#bd4a66" />
      <rect x="270" y="662" width="100" height="7" rx="3" fill="#6d1a2c" />
    </svg>
  )
}

export default function BringSection() {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setShown(true)
      observer.disconnect()
    }, { threshold: 0.35 })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section ref={ref} className={`${styles.section} ${shown ? styles.shown : ''}`} aria-labelledby="bring-title">
      <div className={styles.box}>
        <MailerBox />
      </div>
      <div className={styles.copy}>
        <h2 id="bring-title">What I Bring to the Table</h2>
        <ul>
          {POINTS.map((point) => <li key={point}>{point}</li>)}
        </ul>
      </div>
    </section>
  )
}
