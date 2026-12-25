import { NavLink } from 'react-router-dom'
import Carried from './NavObjects'
import styles from './Navbar.module.css'

// Each tab is a heel carrying something. All heel art shares one 590 x 667 frame.
const HEELS = [
  { to: '/about', label: 'About Me', carries: '/images/nav/star.png' },
  { to: '/ugc', label: 'UGC', carries: '/images/nav/box.png' },
  { to: '/study-abroad', label: 'Study Abroad', carries: '/images/nav/passport.png' },
  { to: '/model', label: 'Model', carries: '/images/nav/camera.png' },
  { to: '/developer', label: 'Developer' }, // the laptop photo already includes its heel
]

export default function Navbar() {
  return (
    <nav className={styles.nav} aria-label="Main">
      <NavLink to="/" className={styles.logo}>
        AYIRA<span className={styles.dot}>.</span>
      </NavLink>

      <div className={styles.heels}>
        {HEELS.map(({ to, label, carries }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => isActive ? `${styles.item} ${styles.active}` : styles.item}
          >
            <svg className={styles.top} viewBox="0 0 590 667" aria-hidden="true">
              {carries ? (
                <>
                  <image href="/images/nav/foot-black.png" width="590" height="667" />
                  <Carried src={carries} />
                </>
              ) : (
                <image href="/images/nav/laptop-black.png" width="590" height="667" />
              )}
            </svg>
            <img className={styles.shaft} src="/images/nav/shaft-black.png" alt="" />
            <span className={styles.label}>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
