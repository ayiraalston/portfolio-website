// Original drawing of a pink shopping basket seen from above.
const range = (n) => Array.from({ length: n }, (_, i) => i)
const lerp = (a, b, t) => a + (b - a) * t

// Slots run from the floor edge up to the rim, fanning out like the sides of a real basket
function walls() {
  const lines = []
  const side = (n, outer, inner) =>
    range(n).forEach((i) => {
      const t = (i + 0.5) / n
      const [ox, oy] = outer(t)
      const [ix, iy] = inner(t)
      for (const [from, to] of [[0.14, 0.46], [0.56, 0.86]]) {
        lines.push([lerp(ox, ix, from), lerp(oy, iy, from), lerp(ox, ix, to), lerp(oy, iy, to)])
      }
    })
  side(12, (t) => [lerp(48, 352, t), 34], (t) => [lerp(82, 318, t), 92]) // top
  side(12, (t) => [lerp(48, 352, t), 466], (t) => [lerp(82, 318, t), 408]) // bottom
  side(17, (t) => [34, lerp(52, 448, t)], (t) => [72, lerp(100, 400, t)]) // left
  side(17, (t) => [366, lerp(52, 448, t)], (t) => [328, lerp(100, 400, t)]) // right
  return lines
}

const WALL_LINES = walls()

export default function BasketArt({ className }) {
  return (
    <svg className={className} viewBox="0 0 400 500" aria-hidden="true">
      <rect x="6" y="6" width="388" height="488" rx="46" fill="#d8457f" />
      <rect x="9" y="8" width="382" height="480" rx="44" fill="#ee6aa0" />
      <rect x="30" y="30" width="340" height="440" rx="30" fill="#c93a74" />
      <rect x="33" y="35" width="334" height="432" rx="28" fill="#e35590" />

      <g stroke="#f4f2f6" strokeWidth="8" strokeLinecap="round">
        {WALL_LINES.map(([x1, y1, x2, y2], i) => <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />)}
      </g>

      <rect x="72" y="90" width="256" height="320" rx="20" fill="#e96298" stroke="#c93a74" strokeWidth="5" />
      <g fill="#f4f2f6" opacity="0.92">
        {range(15).flatMap((row) =>
          range(5).map((col) => (
            <rect key={`${row}-${col}`} x={88 + col * 47} y={104 + row * 20} width="36" height="7" rx="3.5" />
          )))}
      </g>

      {/* Folded-down handles */}
      <g fill="none" strokeLinecap="round">
        <path d="M22 150 V350 M378 150 V350" stroke="#b52e66" strokeWidth="13" />
        <path d="M19 153 V347 M375 153 V347" stroke="#f488b5" strokeWidth="3" />
      </g>
      <path d="M52 13 H348" stroke="#ffa9cc" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}
