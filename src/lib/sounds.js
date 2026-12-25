// Every sound is generated in the browser, so there are no audio files to load.
let ctx
let muted = false

export const isMuted = () => muted
export const setMuted = (value) => { muted = value }

function audio() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return null
    ctx = new AudioCtx()
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function envelope(c, start, dur, gain) {
  const node = c.createGain()
  node.gain.setValueAtTime(gain, start)
  node.gain.exponentialRampToValueAtTime(0.001, start + dur)
  node.connect(c.destination)
  return node
}

function tone(c, { from, to = from, type = 'sine', dur = 0.1, gain = 0.2, delay = 0 }) {
  const start = c.currentTime + delay
  const osc = c.createOscillator()
  osc.type = type
  osc.frequency.setValueAtTime(from, start)
  osc.frequency.exponentialRampToValueAtTime(to, start + dur)
  osc.connect(envelope(c, start, dur, gain))
  osc.start(start)
  osc.stop(start + dur)
}

function noise(c, { freq, dur = 0.03, gain = 0.3, q = 1, delay = 0 }) {
  const start = c.currentTime + delay
  const buffer = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  const source = c.createBufferSource()
  const filter = c.createBiquadFilter()
  source.buffer = buffer
  filter.type = 'bandpass'
  filter.frequency.value = freq
  filter.Q.value = q
  source.connect(filter)
  filter.connect(envelope(c, start, dur, gain))
  source.start(start)
}

const SOUNDS = {
  click: (c) => { noise(c, { freq: 3200, dur: 0.018, gain: 0.5 }); noise(c, { freq: 1900, dur: 0.02, gain: 0.3, delay: 0.045 }) },
  thock: (c) => { tone(c, { from: 190, to: 80, dur: 0.09, gain: 0.35 }); noise(c, { freq: 900, dur: 0.03, gain: 0.35 }) },
  pop: (c) => tone(c, { from: 620, to: 130, dur: 0.09, gain: 0.3 }),
  bubble: (c) => tone(c, { from: 260, to: 900, dur: 0.11, gain: 0.22 }),
  chime: (c) => { tone(c, { from: 880, dur: 0.35, gain: 0.12 }); tone(c, { from: 1320, dur: 0.4, gain: 0.09, delay: 0.07 }) },
  tick: (c) => noise(c, { freq: 5200, dur: 0.012, gain: 0.55, q: 4 }),
  blip: (c) => { tone(c, { from: 520, type: 'square', dur: 0.05, gain: 0.07 }); tone(c, { from: 780, type: 'square', dur: 0.06, gain: 0.07, delay: 0.055 }) },
  clack: (c) => { noise(c, { freq: 1500, dur: 0.025, gain: 0.45, q: 2 }); noise(c, { freq: 2600, dur: 0.02, gain: 0.35, delay: 0.06 }) },
  buzz: (c) => tone(c, { from: 150, to: 110, type: 'sawtooth', dur: 0.14, gain: 0.08 }),
  kick: (c) => tone(c, { from: 150, to: 45, dur: 0.2, gain: 0.6 }),
  snare: (c) => { noise(c, { freq: 1800, dur: 0.14, gain: 0.4, q: 0.7 }); tone(c, { from: 190, to: 120, dur: 0.08, gain: 0.2 }) },
  hat: (c) => noise(c, { freq: 8000, dur: 0.04, gain: 0.3, q: 1.5 }),
}

export function play(name) {
  if (muted) return
  const c = audio()
  if (c) SOUNDS[name](c)
}
