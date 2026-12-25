import { useEffect, useRef, useState } from 'react'
import AboutHeader from '../components/AboutHeader'
import styles from './About.module.css'

const TYPED_TEXT = 'Chosen One.'

function useTypingEffect(text, { speed = 80, startDelay = 400 } = {}) {
  const [displayed, setDisplayed] = useState('')
  const [started, setStarted] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setStarted(true) },
      { threshold: 0.5 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!started) return
    let i = 0
    const timeout = setTimeout(() => {
      const interval = setInterval(() => {
        i++
        setDisplayed(text.slice(0, i))
        if (i >= text.length) clearInterval(interval)
      }, speed)
      return () => clearInterval(interval)
    }, startDelay)
    return () => clearTimeout(timeout)
  }, [started, text, speed, startDelay])

  return { displayed, ref }
}

export default function About() {
  const { displayed, ref } = useTypingEffect(TYPED_TEXT)
  return (
    <main className={styles.main}>
      <AboutHeader />

      <section className={styles.intro}>
        <div className={styles.bioBlock}>
          <div className={styles.right}>
            <p className={styles.handNote}>Did you know..</p>

            <h2 className={styles.bigQuote} ref={ref}>
              Ayira means<br />
              <em className={styles.typed}>
                &lsquo;<span>{displayed}</span><span className={`${styles.cursor} ${displayed.length === TYPED_TEXT.length ? styles.cursorDone : ''}`}>|</span>&rsquo;
              </em>
            </h2>

            <p className={styles.bio}>
              Hi, I'm Ayira, and I live up to my name! I believe being chosen means giving my all to my pursuits. Creativity doesn't have to pick a lane, and this portfolio is proof of that.
            </p>

          </div>
        </div>
      </section>

      {/* poster sitting right above the contact footer */}
      <div className={styles.poster}>
        <img
          src="/images/keep-evolving.jpg"
          alt="Keep evolving: Ayira smiling in a crown behind large pink lettering"
          width="1092"
          height="1440"
          loading="lazy"
        />
      </div>
    </main>
  )
}
