import styles from './ModelHero.module.css'
import { BRANDS } from '../data/brands'

const LINKS = [
  { label: 'Instagram', href: 'https://www.instagram.com/ayiraalston_' },
  { label: 'TikTok', href: 'https://www.tiktok.com/@ayiraalston' },
  { label: 'Email', href: 'mailto:ayira.modeling@gmail.com' },
]

export default function ModelHero() {
  return (
    <header className={styles.hero}>
      <div className={styles.stage}>
        <img
          className={styles.photo}
          src="/images/ayira-cutout.webp"
          alt="Ayira Alston in a black ribbed halter top"
        />
        <div className={styles.intro}>
          <h1 className={styles.name}>
            <span>Ayira</span> <span>Alston</span>
          </h1>
          <p className={styles.role}>Model · UGC Creator</p>
          <ul className={styles.links}>
            {LINKS.map(({ label, href }) => (
              <li key={label}>
                <a href={href} {...(href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={styles.strip}>
        <p>Brands I’ve worked with</p>
        <ul>
          {BRANDS.map((brand) => (
            <li key={brand.id}>
              <img src={`/ugc/logos/${brand.id}.png`} alt={brand.name} />
            </li>
          ))}
        </ul>
      </div>
    </header>
  )
}
