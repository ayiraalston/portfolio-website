import LETTERS from './nameLettering'
import styles from './AboutHeader.module.css'

// The view box starts a little left of and above the letters so nothing clips
const box = (count) => `-6 -14 ${LETTERS[count - 1].right + 12} 126`
const paths = (count) => LETTERS.slice(0, count).map((l, i) => <path key={i} d={l.d} />)

// "A, AY, AYI, AYIR, AYIRA" in custom lettering, the last one in orange and pink
export default function NameBuild() {
  const total = LETTERS.length
  return (
    <h1 className={styles.name} aria-label="Ayira">
      {LETTERS.map((_, i) => {
        const count = i + 1
        const delay = { animationDelay: `${0.2 + i * 0.3}s` }
        if (count < total) {
          return (
            <svg key={count} viewBox={box(count)} style={delay} aria-hidden="true">
              {paths(count)}
            </svg>
          )
        }
        return (
          <svg key={count} className={styles.big} viewBox={box(count)} style={delay} aria-hidden="true">
            <defs>
              <clipPath id="ayira-name">{paths(count)}</clipPath>
              <linearGradient id="ayira-base">
                <stop offset="0" stopColor="#ff9a2e" />
                <stop offset="0.55" stopColor="#ff5fa8" />
                <stop offset="1" stopColor="#ff8a4c" />
              </linearGradient>
              <radialGradient id="ayira-orange">
                <stop offset="0" stopColor="#ff7a00" />
                <stop offset="1" stopColor="#ff7a00" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="ayira-pink">
                <stop offset="0" stopColor="#ff1f8f" />
                <stop offset="1" stopColor="#ff1f8f" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g clipPath="url(#ayira-name)">
              <rect x="-6" y="-14" width="100%" height="126" fill="url(#ayira-base)" />
              <circle className={styles.orange} cx="90" cy="30" r="130" fill="url(#ayira-orange)" />
              <circle className={styles.pink} cx="330" cy="70" r="150" fill="url(#ayira-pink)" />
            </g>
          </svg>
        )
      })}
    </h1>
  )
}
