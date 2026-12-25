import styles from './Digitals.module.css'

const CARD = '/images/digitals/card.jpg'

export default function Digitals() {
  return (
    <section className={styles.section} aria-label="Digitals">
      <div className={styles.row}>
        <img
          className={styles.full}
          src="/images/digitals/full-body.jpg"
          alt="Full-length digital of Ayira in a black crop top, blue jeans and black heels"
          width="1206"
          height="1782"
        />
        <a className={styles.card} href={CARD} target="_blank" rel="noopener noreferrer" title="Open the card full size">
          <img
            src={CARD}
            alt="Ayira’s digital card: four photos. Height 5′5″, bust 34, waist 27, hips 34, shoes US 9, dress US 2, black hair, black eyes."
            width="1080"
            height="1350"
          />
        </a>
      </div>
    </section>
  )
}
