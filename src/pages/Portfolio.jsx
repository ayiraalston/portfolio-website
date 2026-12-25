import styles from './Portfolio.module.css'
import InstagramMockup from '../components/InstagramMockup'
import ModelHero from '../components/ModelHero'
import ContactSheet from '../components/ContactSheet'
import Digitals from '../components/Digitals'
import Mosaic from '../components/Mosaic'
import VideoSlides from '../components/VideoSlides'

export default function Portfolio() {
  return (
    <main className={styles.main}>
      <ModelHero />

      {/* nine headshots that change every second */}
      <ContactSheet />

      <Digitals />

      <Mosaic />

      <VideoSlides />

      <section className={styles.parallaxSection}>
        <div className={styles.parallaxBg} />
        <div className={styles.parallaxOverlay} />
        <div className={styles.parallaxContent}>
          <InstagramMockup />
          <a
            href="https://www.instagram.com/ayiraalston_"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.igBtn}
          >
            Follow on Instagram
          </a>
        </div>
      </section>
    </main>
  )
}
