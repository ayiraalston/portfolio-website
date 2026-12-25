// Small 2D simulation for the logos in the basket. It writes transforms straight to the
// DOM so dragging stays smooth without re-rendering React on every frame.
const BASE_TILT = -6 // resting angle of the basket, degrees
const INSET_X = 0.09 // the basket rim, as a share of its width / height
const INSET_Y = 0.07
const TILE = 0.2 // logo size as a share of the basket width
const BIG = 1.15

const clamp = (v, min, max) => Math.max(min, Math.min(max, v))

export function createSlosh({ basket, tiles, specs, onBump }) {
  let W = 0
  let H = 0
  let bodies = []
  let frame = 0
  let last = 0
  let grabbed = null // pointer position where the grab started
  let releasedAt = -10
  let lastBump = 0
  const rig = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 }

  const angle = () => BASE_TILT + clamp(rig.vx * 0.012, -10, 10)

  function paint() {
    basket.style.transform = `translate(${rig.x}px, ${rig.y}px) rotate(${angle()}deg)`
    bodies.forEach((b, i) => {
      tiles[i].style.transform = `translate(${b.x - b.size / 2}px, ${b.y - b.size / 2}px) rotate(${b.a}deg)`
    })
  }

  function layout() {
    W = basket.offsetWidth
    H = basket.offsetHeight
    bodies = specs.map((spec, i) => {
      const size = W * TILE * (spec.big ? BIG : 1)
      tiles[i].style.width = `${size}px`
      tiles[i].style.height = `${size}px`
      const x = W * INSET_X + spec.x * W * (1 - INSET_X * 2)
      const y = H * INSET_Y + spec.y * H * (1 - INSET_Y * 2)
      return { x, y, vx: 0, vy: 0, a: spec.tilt, va: 0, size, r: size * 0.47, hx: x, hy: y, ha: spec.tilt }
    })
    paint()
  }

  function bump(speed) {
    const now = performance.now()
    if (speed > 220 && now - lastBump > 90) {
      lastBump = now
      onBump(speed)
    }
  }

  function step(dt, time) {
    // The basket chases the pointer on a slightly springy leash
    const ax = (rig.tx - rig.x) * 190 - rig.vx * 17
    const ay = (rig.ty - rig.y) * 190 - rig.vy * 17
    rig.vx += ax * dt
    rig.vy += ay * dt
    rig.x += rig.vx * dt
    rig.y += rig.vy * dt

    // Logos feel the opposite of the basket's acceleration, in the basket's own frame
    const rad = (-angle() * Math.PI) / 180
    const fx = -(ax * Math.cos(rad) - ay * Math.sin(rad)) * 1.3
    const fy = -(ax * Math.sin(rad) + ay * Math.cos(rad)) * 1.3

    const since = grabbed ? 0 : time - releasedAt
    const pull = grabbed ? 0 : clamp(since / 0.7, 0, 1) * 34 // eases each logo back to its spot
    const drag = grabbed ? 1.6 : 1.6 + clamp(since, 0, 1) * 6
    const solid = since < 0.8 // collisions stop while settling so nothing gets jammed

    for (const b of bodies) {
      b.vx += (fx + (b.hx - b.x) * pull) * dt
      b.vy += (fy + (b.hy - b.y) * pull) * dt
      b.vx *= Math.exp(-drag * dt)
      b.vy *= Math.exp(-drag * dt)
      b.x += b.vx * dt
      b.y += b.vy * dt

      b.va += (b.ha - b.a) * pull * dt
      b.va *= Math.exp(-(grabbed ? 1.5 : 5) * dt)
      b.a += b.va * dt
    }

    if (solid) {
      for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) {
          const p = bodies[i]
          const q = bodies[j]
          const dx = q.x - p.x
          const dy = q.y - p.y
          const dist = Math.hypot(dx, dy) || 0.01
          const overlap = p.r + q.r - dist
          if (overlap <= 0) continue
          const nx = dx / dist
          const ny = dy / dist
          p.x -= (nx * overlap) / 2
          p.y -= (ny * overlap) / 2
          q.x += (nx * overlap) / 2
          q.y += (ny * overlap) / 2
          const closing = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny
          if (closing <= 0) continue
          const push = closing * 0.75
          p.vx -= push * nx
          p.vy -= push * ny
          q.vx += push * nx
          q.vy += push * ny
          const spin = ((q.vx - p.vx) * -ny + (q.vy - p.vy) * nx) * 0.25
          p.va += spin
          q.va -= spin
          bump(closing)
        }
      }
    }

    // Walls always hold, so logos can't leave the basket
    for (const b of bodies) {
      const half = b.size / 2
      const minX = W * INSET_X + half
      const maxX = W * (1 - INSET_X) - half
      const minY = H * INSET_Y + half
      const maxY = H * (1 - INSET_Y) - half
      if (b.x < minX || b.x > maxX) {
        bump(Math.abs(b.vx))
        b.x = clamp(b.x, minX, maxX)
        b.va += b.vy * 0.2
        b.vx *= -0.55
      }
      if (b.y < minY || b.y > maxY) {
        bump(Math.abs(b.vy))
        b.y = clamp(b.y, minY, maxY)
        b.va -= b.vx * 0.2
        b.vy *= -0.55
      }
    }
  }

  function tick(ms) {
    const time = ms / 1000
    const dt = clamp(time - last, 0, 1 / 30)
    last = time
    for (let i = 0; i < 3; i++) step(dt / 3, time)
    paint()
    frame = grabbed || time - releasedAt < 2.6 ? requestAnimationFrame(tick) : 0
    if (!frame) rest()
  }

  function rest() {
    Object.assign(rig, { x: 0, y: 0, vx: 0, vy: 0 })
    for (const b of bodies) Object.assign(b, { x: b.hx, y: b.hy, vx: 0, vy: 0, a: b.ha, va: 0 })
    paint()
  }

  function wake() {
    if (frame) return
    last = performance.now() / 1000
    frame = requestAnimationFrame(tick)
  }

  const observer = new ResizeObserver(() => {
    if (basket.offsetWidth !== W || basket.offsetHeight !== H) layout()
  })
  observer.observe(basket)
  layout()

  return {
    grab(x, y) {
      grabbed = { x: x - rig.x, y: y - rig.y }
      wake()
    },
    move(x, y) {
      if (!grabbed) return
      rig.tx = clamp(x - grabbed.x, -150, 150)
      rig.ty = clamp(y - grabbed.y, -110, 110)
    },
    release() {
      if (!grabbed) return
      grabbed = null
      rig.tx = 0
      rig.ty = 0
      releasedAt = performance.now() / 1000
    },
    shake() {
      releasedAt = performance.now() / 1000
      rig.vx += (Math.random() < 0.5 ? -1 : 1) * 900
      rig.vy += (Math.random() - 0.5) * 500
      for (const b of bodies) {
        b.vx += (Math.random() - 0.5) * 1400
        b.vy += (Math.random() - 0.5) * 1400
        b.va += (Math.random() - 0.5) * 500
      }
      wake()
    },
    destroy() {
      cancelAnimationFrame(frame)
      observer.disconnect()
    },
  }
}
