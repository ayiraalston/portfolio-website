// What a heel carries: a silver tray with a picture resting on it.
// Coordinates match the heel art, where the tray sits from y 345 to 376.
const TRAY = 'M45 345H545L588 368Q590 376 578 376H12Q0 376 2 368Z'

export default function Carried({ src }) {
  return (
    <>
      <path d={TRAY} fill="#b9bbc0" stroke="#7d8087" strokeWidth="4" />
      {/* bottom-aligned and centred inside this box, whatever its shape */}
      <image href={src} x="75" y="0" width="440" height="350" preserveAspectRatio="xMidYMax meet" />
    </>
  )
}
