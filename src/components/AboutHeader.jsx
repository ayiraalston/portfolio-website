import NameBuild from './NameBuild'
import styles from './AboutHeader.module.css'

// Magazine-style header: the name builds up letter by letter beside a
// photo cut down the middle of the face.
export default function AboutHeader() {
  return (
    <header className={styles.header}>
      <NameBuild />

      <div className={styles.body}>
        <p>
          <span className={styles.hidden}>Ayira </span>
          is a Computer Science student at the University of Florida whose passions extend across technology, creativity, and cultural exploration. As an aspiring software engineer, she enjoys discovering how technology can transform ideas into meaningful experiences, with a particular interest in exploring game development and interactive design. She is equally passionate about modeling, user-generated content (UGC), photography, and digital storytelling, using these creative outlets to express her individuality and connect with others.
        </p>
        <p>
          Beyond her technical and creative pursuits, Ayira has a deep appreciation for travel and cultural immersion. Her international experiences have strengthened her curiosity about different perspectives, traditions, and ways of life, while fueling her dedication to learning Japanese and her aspirations of becoming fluent. Through her involvement in brand ambassador roles, she also enjoys building connections, representing innovative brands, and engaging with communities that align with her interests.
        </p>
        <p>
          Rather than limiting herself to a single industry or identity, Ayira embraces being a multifaceted individual. She hopes to build a career and lifestyle that allow her to pursue both her technical ambitions and creative passions while continuously exploring the world, challenging herself, and inspiring others to embrace the many dimensions of who they are.
        </p>
      </div>

      <div className={styles.photo}>
        <img
          src="/images/about-header.jpg"
          alt="Ayira with short curls, gold earrings and a metallic halter top, lit in warm orange"
          width="821"
          height="2576"
        />
      </div>
    </header>
  )
}
