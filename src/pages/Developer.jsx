import { useState } from 'react'
import { PROJECTS } from '../data/projects'
import { play, isMuted, setMuted } from '../lib/sounds'
import LinkedInMockup from '../components/LinkedInMockup'
import KnowledgeFlow from '../components/demos/KnowledgeFlow'
import OrbitSlider from '../components/demos/OrbitSlider'
import FeatureCards from '../components/demos/FeatureCards'
import BeatPad from '../components/demos/BeatPad'
import PitayaGame from '../components/demos/PitayaGame'
import OkaPet from '../components/demos/OkaPet'
import ImpostorGame from '../components/demos/ImpostorGame'
import shared from './Portfolio.module.css'
import styles from './Developer.module.css'

const DEMOS = { sde: KnowledgeFlow, leto: OrbitSlider, aequity: FeatureCards, beat: BeatPad, pitaya: PitayaGame, oka: OkaPet, phishta: ImpostorGame }

// Purely for fun: each one has its own sound and wiggle
const TOYS = [
  ['</>', 'click', 'spin'],
  ['{ }', 'thock', 'squish'],
  ['♪', 'chime', 'bounce'],
  ['★', 'pop', 'spin'],
  ['✈', 'bubble', 'fly'],
  ['☺', 'blip', 'bounce'],
  ['✦', 'tick', 'squish'],
  ['#', 'clack', 'fly'],
]

function Toy({ glyph, sound, motion }) {
  const [presses, setPresses] = useState(0)

  return (
    <button
      type="button"
      className={styles.toy}
      onClick={() => { play(sound); setPresses(presses + 1) }}
      aria-label={`Play the ${sound} sound`}
    >
      {/* A new key restarts the animation on every press */}
      <span key={presses} className={presses ? styles[motion] : ''}>{glyph}</span>
      {presses > 0 && <i key={`burst-${presses}`} className={styles.burst} aria-hidden="true" />}
    </button>
  )
}

function LinkButton({ href, label }) {
  if (href) {
    return (
      <a className={styles.bigButton} href={href} target="_blank" rel="noopener noreferrer" onClick={() => play('chime')}>
        {label}
      </a>
    )
  }
  return (
    <button type="button" className={`${styles.bigButton} ${styles.soon}`} onClick={() => play('buzz')} aria-disabled="true">
      {label} <small>soon</small>
    </button>
  )
}

export default function Developer() {
  const [current, setCurrent] = useState(0)
  const [muted, setMutedState] = useState(isMuted)
  const [shakes, setShakes] = useState(0)
  const project = PROJECTS[current]
  const Demo = DEMOS[project.id]

  const select = (i) => {
    play('click')
    setCurrent(i)
  }

  const onTabKey = (e) => {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!move) return
    e.preventDefault()
    const next = (current + move + PROJECTS.length) % PROJECTS.length
    select(next)
    e.currentTarget.children[next].focus()
  }

  const toggleSound = () => {
    setMuted(!muted)
    setMutedState(!muted)
    if (muted) play('chime')
  }

  return (
    <main className={styles.main}>
      <div key={shakes} className={`${styles.window} ${shakes ? styles.shake : ''}`}>
        <header className={styles.titleBar}>
          <h1>MY_PROJECTS.EXE</h1>
          <div className={styles.controls}>
            <button type="button" className={styles.soundToggle} onClick={toggleSound} aria-pressed={!muted}>
              {muted ? 'Sound off' : 'Sound on'}
            </button>
            {[['_', 'Minimize'], ['□', 'Maximize'], ['✕', 'Close']].map(([glyph, name]) => (
              <button
                key={name}
                type="button"
                className={styles.control}
                onClick={() => { play('clack'); setShakes(shakes + 1) }}
                aria-label={`${name} (just for show)`}
              >
                {glyph}
              </button>
            ))}
          </div>
        </header>

        <div className={styles.body}>
          <aside className={styles.side}>
            <div className={styles.toys}>
              {TOYS.map(([glyph, sound, motion]) => (
                <Toy key={sound} glyph={glyph} sound={sound} motion={motion} />
              ))}
            </div>
            <div className={styles.links}>
              {project.demo !== undefined && <LinkButton href={project.demo} label="Demo" />}
              {project.video !== undefined && <LinkButton href={project.video} label="Video" />}
            </div>
          </aside>

          <div className={styles.content}>
            <div className={styles.tabs} role="tablist" aria-label="Projects" onKeyDown={onTabKey}>
              {PROJECTS.map((p, i) => (
                <button
                  key={p.id}
                  id={`tab-${p.id}`}
                  type="button"
                  role="tab"
                  aria-selected={i === current}
                  aria-controls="project-panel"
                  tabIndex={i === current ? 0 : -1}
                  className={styles.tab}
                  onClick={() => select(i)}
                >
                  {p.file}
                </button>
              ))}
            </div>

            <section key={project.id} id="project-panel" role="tabpanel" aria-labelledby={`tab-${project.id}`} className={[styles.panel, project.wide && styles.wide, !Demo && styles.solo].filter(Boolean).join(' ')}>
              <div className={styles.info}>
                <h2>{project.title}</h2>
                {project.stack && <p className={styles.stack}>{project.stack}</p>}
                <div className={styles.shot}>
                  {project.embed ? (
                    <iframe src={project.embed} title={`${project.title} video`} allow="fullscreen; encrypted-media; picture-in-picture" allowFullScreen />
                  ) : (
                    <img src={project.img} alt={`${project.title} preview`} />
                  )}
                  {project.sticker && <span className={styles.sticker}>{project.sticker}</span>}
                </div>
                <p>{project.desc}</p>
              </div>

              {Demo && (
                <div className={styles.demo}>
                  <div className={styles.demoBar}>try_it.exe</div>
                  <div className={styles.demoBody}>
                    <Demo muted={muted} />
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>

        <footer className={styles.statusBar} aria-hidden="true">
          <span>✦ {PROJECTS.length} items</span>
          <span className={styles.cursorBlink}>ready_</span>
        </footer>
      </div>

      <section className={`${shared.parallaxSection} ${shared.parallaxSectionDev}`}>
        <div className={`${shared.parallaxBg} ${shared.parallaxBgDev}`} />
        <div className={shared.parallaxOverlay} />
        <div className={shared.parallaxContent}>
          <LinkedInMockup />
          <a href="https://www.linkedin.com/in/ayiraalston/" target="_blank" rel="noopener noreferrer" className={shared.igBtn}>
            Connect on LinkedIn
          </a>
        </div>
      </section>
    </main>
  )
}
