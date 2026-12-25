// A small WebGL globe: silver ocean with a raised grid and glossy pink continents.
// The coastlines come from Natural Earth (public domain), baked into /globe/earth.png.

const VERT = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }'

const FRAG = `
precision highp float;
uniform sampler2D map;
uniform vec2 center;
uniform float radius;
uniform vec2 look; // latitude, longitude facing the viewer (radians)

const float PI = 3.14159265;
const float TOP = 1.024; // how far the land stands out of the ocean

vec3 toGlobe(vec3 v) {
  float s = sin(look.x), c = cos(look.x);
  vec3 a = vec3(v.x, v.y * c + v.z * s, -v.y * s + v.z * c);
  s = sin(look.y); c = cos(look.y);
  return vec3(a.x * c + a.z * s, a.y, -a.x * s + a.z * c);
}
vec3 toView(vec3 p) {
  float s = sin(look.y), c = cos(look.y);
  vec3 a = vec3(p.x * c - p.z * s, p.y, p.x * s + p.z * c);
  s = sin(look.x); c = cos(look.x);
  return vec3(a.x, a.y * c - a.z * s, a.y * s + a.z * c);
}
vec2 uvOf(vec3 p) {
  return vec2(atan(p.x, p.z) / (2.0 * PI) + 0.5, 0.5 - asin(clamp(p.y, -1.0, 1.0)) / PI);
}
float landAt(vec3 v) {
  return texture2D(map, uvOf(toGlobe(normalize(v)))).g;
}

// A pretend photo studio for the chrome to reflect
vec3 studio(vec3 n) {
  vec3 r = vec3(2.0 * n.z * n.x, 2.0 * n.z * n.y, 2.0 * n.z * n.z - 1.0);
  vec3 col = mix(vec3(0.86, 0.66, 0.79), vec3(0.93, 0.93, 0.96), smoothstep(-0.7, 0.75, r.y));
  col = mix(col, vec3(0.50, 0.48, 0.55), 0.75 * (1.0 - smoothstep(0.0, 0.38, abs(r.y + 0.06 + 0.18 * r.x))));
  col += 0.32 * (1.0 - smoothstep(0.0, 0.34, abs(r.x + 0.55))) * smoothstep(-0.3, 0.5, r.y);
  col += 0.18 * (1.0 - smoothstep(0.0, 0.16, abs(r.x - 0.68)));
  return col;
}

// Raised meridians and parallels every 10 degrees
vec3 ocean(vec3 v) {
  vec3 p = toGlobe(v);
  float lat = degrees(asin(clamp(p.y, -1.0, 1.0)));
  float lon = degrees(atan(p.x, p.z));
  float px = degrees(1.0 / (radius * max(v.z, 0.25)));
  float dLat = mod(lat + 5.0, 10.0) - 5.0;
  float dLon = (mod(lon + 5.0, 10.0) - 5.0) * cos(radians(lat));
  float w = max(0.34, px * 0.6);
  float line = max(1.0 - smoothstep(w - px * 0.6, w + px * 0.6, abs(dLat)),
                   (1.0 - smoothstep(w - px * 0.6, w + px * 0.6, abs(dLon))) * step(abs(lat), 80.0));
  float shade = max(1.0 - smoothstep(w * 0.5, w * 1.6, abs(dLat + w * 1.7)),
                    (1.0 - smoothstep(w * 0.5, w * 1.6, abs(dLon - w * 1.7))) * step(abs(lat), 80.0));
  vec3 col = studio(v);
  col *= 1.0 - 0.24 * shade * (1.0 - line);
  return mix(col, col * 0.4 + 0.66, line);
}

vec3 landTop(vec3 v) {
  vec3 p = toGlobe(v);
  vec2 uv = uvOf(p);
  float lat = asin(clamp(p.y, -1.0, 1.0));
  float lon = atan(p.x, p.z);
  vec2 d = vec2(5.0 / 4096.0, 5.0 / 2048.0);
  float east = texture2D(map, uv + vec2(d.x, 0.0)).r - texture2D(map, uv - vec2(d.x, 0.0)).r;
  float north = texture2D(map, uv - vec2(0.0, d.y)).r - texture2D(map, uv + vec2(0.0, d.y)).r;
  vec3 e = vec3(cos(lon), 0.0, -sin(lon));
  vec3 n = vec3(-sin(lat) * sin(lon), cos(lat), -sin(lat) * cos(lon));
  vec3 bumped = normalize(toView(normalize(p - (e * east + n * north) * 0.85)));

  vec3 light = normalize(vec3(-0.55, 0.65, 0.55));
  float diffuse = max(dot(bumped, light), 0.0);
  float spec = pow(max(dot(bumped, normalize(light + vec3(0.0, 0.0, 1.0))), 0.0), 40.0);
  float coast = 1.0 - smoothstep(0.5, 0.92, texture2D(map, uv).r);
  vec3 pink = vec3(0.98, 0.66, 0.83) * (0.68 + 0.38 * diffuse);
  vec3 col = mix(ocean(v), pink, 0.84); // see-through enough to hint at the grid
  col = mix(col, vec3(1.0, 0.52, 0.76) * (0.6 + 0.55 * diffuse), coast * 0.55);
  return col + spec * 0.75;
}

void main() {
  vec2 xy = (gl_FragCoord.xy - center) / radius;
  float r = length(xy);
  if (r > TOP + 2.0 / radius) { gl_FragColor = vec4(0.0); return; }

  float zTop = sqrt(max(TOP * TOP - r * r, 0.0));
  vec3 outer = vec3(xy, zTop) / TOP;
  float cover = smoothstep(0.38, 0.62, landAt(outer));
  float edgeTop = clamp((TOP - r) * radius + 0.5, 0.0, 1.0);

  vec4 under = vec4(0.0);
  if (cover < 1.0) {
    // Look down the side of the raised land before reaching the water
    float zSea = r < 1.0 ? sqrt(1.0 - r * r) : 0.0;
    float wall = 0.0;
    for (int i = 1; i <= 7; i++) {
      float z = mix(zTop, zSea, float(i) / 7.0);
      wall = max(wall, smoothstep(0.38, 0.62, landAt(vec3(xy, z))));
    }
    float sea = clamp((1.0 - r) * radius + 0.5, 0.0, 1.0);
    if (sea > 0.0) under = vec4(ocean(vec3(xy, zSea) / max(length(vec3(xy, zSea)), 1.0)), 1.0) * sea;
    under = mix(under, vec4(0.80, 0.33, 0.58, 1.0), wall * edgeTop);
  }

  vec4 col = under;
  if (cover > 0.0) col = mix(under, vec4(landTop(outer), 1.0), cover * edgeTop);
  // Soft pink glow around the rim
  float rim = pow(clamp(r, 0.0, 1.0), 6.0);
  col.rgb = mix(col.rgb, vec3(1.0, 0.82, 0.92) * col.a, rim * 0.4);
  gl_FragColor = col; // premultiplied
}`

const clamp = (v, min, max) => Math.max(min, Math.min(max, v))
const RAD = Math.PI / 180
const wrap = (deg) => ((deg + 540) % 360) - 180

function compile(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
  return shader
}

/** Returns a controller, or null when the browser can't draw the globe. */
export function createGlobe(canvas, { places, reduced, onFrame }) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false })
  if (!gl) return null

  let program
  try {
    program = gl.createProgram()
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT))
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  } catch (err) {
    console.warn('Globe shader failed', err)
    return null
  }
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const attr = gl.getAttribLocation(program, 'p')
  gl.enableVertexAttribArray(attr)
  gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0)
  const at = (name) => gl.getUniformLocation(program, name)
  const uCenter = at('center')
  const uRadius = at('radius')
  const uLook = at('look')

  const view = { lat: 18, lng: 18, zoom: 1, shift: 0 }
  const target = { zoom: 1, shift: 0 }
  const velocity = { lat: 0, lng: 0 }
  let width = 0
  let height = 0
  let ready = false
  let visible = true
  let drag = null
  let flight = null
  let held = false
  let resumeAt = 0
  let frame = 0
  let last = 0
  let dirty = true

  const radius = () => Math.min(width, height) * 0.45 * view.zoom

  function draw() {
    const dpr = canvas.width / width
    const R = radius()
    const cx = width / 2 - view.shift * width
    const cy = height / 2
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(uCenter, cx * dpr, (height - cy) * dpr)
    gl.uniform1f(uRadius, R * dpr)
    gl.uniform2f(uLook, view.lat * RAD, view.lng * RAD)
    gl.drawArrays(gl.TRIANGLES, 0, 3)

    // Where each pin lands on screen, and whether it has gone round the back
    const s = Math.sin(view.lat * RAD)
    const c = Math.cos(view.lat * RAD)
    onFrame(places.map(({ lat, lng }) => {
      const dl = (lng - view.lng) * RAD
      const x = Math.cos(lat * RAD) * Math.sin(dl)
      const y0 = Math.sin(lat * RAD)
      const z0 = Math.cos(lat * RAD) * Math.cos(dl)
      const y = y0 * c - z0 * s
      const z = y0 * s + z0 * c
      const px = cx + x * R * 1.024
      const py = cy - y * R * 1.024
      const inFrame = px > 12 && px < width - 12 && py > 40 && py < height
      return { x: px, y: py, tilt: (Math.atan2(x, y) / RAD) * (1 - Math.max(z, 0)), front: z > 0.08 && inFrame }
    }))
  }

  function tick(ms) {
    frame = requestAnimationFrame(tick)
    const dt = clamp((ms - last) / 1000, 0, 0.05)
    last = ms
    if (!ready || !visible || !width) return

    if (flight) {
      const t = clamp((ms - flight.start) / flight.ms, 0, 1)
      const e = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2
      view.lat = flight.lat + flight.dLat * e
      view.lng = wrap(flight.lng + flight.dLng * e)
      if (t === 1) flight = null
      dirty = true
    } else if (!drag && (Math.abs(velocity.lng) > 1 || Math.abs(velocity.lat) > 1)) {
      view.lng = wrap(view.lng + velocity.lng * dt)
      view.lat = clamp(view.lat + velocity.lat * dt, -75, 75)
      velocity.lng *= Math.exp(-3 * dt)
      velocity.lat *= Math.exp(-3 * dt)
      dirty = true
    } else if (!drag && !held && !reduced && ms > resumeAt) {
      view.lng = wrap(view.lng + 6 * dt)
      dirty = true
    }

    for (const key of ['zoom', 'shift']) {
      const gap = target[key] - view[key]
      if (Math.abs(gap) < 0.001) continue
      view[key] += reduced ? gap : gap * Math.min(1, dt * 8)
      dirty = true
    }

    if (dirty) {
      dirty = false
      draw()
    }
  }

  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    dirty = true
  }

  const image = new Image()
  image.onload = () => {
    let source = image
    // Older phones can't hold the full-size map
    if (gl.getParameter(gl.MAX_TEXTURE_SIZE) < image.width) {
      source = document.createElement('canvas')
      source.width = 2048
      source.height = 1024
      source.getContext('2d').drawImage(image, 0, 0, 2048, 1024)
    }
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    ready = true
    dirty = true
  }
  image.src = '/globe/earth.png'

  const sizes = new ResizeObserver(resize)
  sizes.observe(canvas)
  const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; dirty = true })
  seen.observe(canvas)
  resize()
  frame = requestAnimationFrame(tick)

  const pause = () => { resumeAt = performance.now() + 3500 }

  return {
    down(x, y) {
      drag = { x, y, at: performance.now() }
      flight = null
      velocity.lat = velocity.lng = 0
    },
    move(x, y) {
      if (!drag) return
      const now = performance.now()
      const perPixel = 1 / (radius() * RAD)
      const dLng = -(x - drag.x) * perPixel
      const dLat = (y - drag.y) * perPixel
      view.lng = wrap(view.lng + dLng)
      view.lat = clamp(view.lat + dLat, -75, 75)
      const dt = Math.max(now - drag.at, 8) / 1000
      velocity.lng = clamp(dLng / dt, -240, 240)
      velocity.lat = clamp(dLat / dt, -240, 240)
      drag = { x, y, at: now }
      dirty = true
    },
    up() {
      if (!drag) return
      if (reduced || performance.now() - drag.at > 90) velocity.lat = velocity.lng = 0
      drag = null
      pause()
    },
    flyTo({ lat, lng }) {
      velocity.lat = velocity.lng = 0
      const goal = clamp(lat, -60, 60)
      flight = {
        start: performance.now(), ms: reduced ? 1 : 900,
        lat: view.lat, lng: view.lng, dLat: goal - view.lat, dLng: wrap(lng - view.lng),
      }
    },
    nudge(dLng, dLat) {
      view.lng = wrap(view.lng + dLng)
      view.lat = clamp(view.lat + dLat, -75, 75)
      pause()
      dirty = true
    },
    zoom(factor) { target.zoom = clamp(target.zoom * factor, 0.8, 1.9) },
    setShift(value) { target.shift = value },
    hold(value) {
      held = value
      if (!value) pause()
    },
    destroy() {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      seen.disconnect()
      image.onload = null
    },
  }
}
