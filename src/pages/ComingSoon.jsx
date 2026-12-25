import PosterText from '../components/PosterText'
import styles from './ComingSoon.module.css'

// Placeholder for sections whose content isn't ready yet
export default function ComingSoon({ lines }) {
  return (
    <main className={styles.main}>
      <PosterText as="h1" lines={lines} />
      <p className={styles.note}>Coming soon.</p>
    </main>
  )
}
