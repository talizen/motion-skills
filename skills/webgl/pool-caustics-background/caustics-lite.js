// caustics-lite.js — sunlight on a pool floor, one fragment pass, raw WebGL 1, no dependencies.
// From the Talizen Motion "Stillwater" site, reduced for reuse: two drifting Voronoi-edge networks
// (F2 - F1) make the caustic lines, a slow noise warp bends them like refracted light, and the
// three colour channels are sampled a touch apart so the brightest lines split into faint colour.
//
//   const water = createCaustics(canvas, LOOKS, { look: 0, shade: 0 })
//   water.setLook(1, [0.7, 0.5])  // ease to another look, ripple out from uv (0..1, y down)
//   water.setShade(1)             // 0 = darken the left text column, 1 = even light
//   water.setPocket([0.8, 0.86])  // darken a soft pocket under small text (uv), null to clear
//   water.setPaused(true)         // stop drawing while an opaque section covers the canvas
//   water.destroy()
//
// A look: { deep: [r,g,b] water body, light: [r,g,b] caustic colour, scale: cells across the
// floor (bigger = smaller, shallower), speed: surface motion, bright: sunlight strength }.
// Returns null without WebGL; keep a background colour on the page for that case.

function createCaustics(canvas, looks, options = {}) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false })
  if (!gl) return null

  const VERT = `
    attribute vec2 p;
    varying vec2 uv;
    void main() { uv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5); gl_Position = vec4(p, 0.0, 1.0); }`

  const FRAG = `
    precision highp float;
    uniform vec2 res;
    uniform float phase, scale, bright, shade;
    uniform vec3 deep, light, base;
    uniform vec4 ripple; // x: age (s), y: strength, zw: origin uv
    uniform vec3 pocket; // xy: centre uv, z: strength (0 = off)
    varying vec2 uv;

    vec2 hash2(vec2 p) {
      p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
      return fract(sin(p) * 43758.5453);
    }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash2(i).x, hash2(i + vec2(1, 0)).x, u.x), mix(hash2(i + vec2(0, 1)).x, hash2(i + vec2(1, 1)).x, u.x), u.y);
    }
    // distance between the nearest and second-nearest moving cell centre: 0 on the cell edges
    float cells(vec2 p, float t) {
      vec2 ip = floor(p), fp = fract(p);
      float f1 = 8.0, f2 = 8.0;
      for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
        vec2 g = vec2(float(i), float(j));
        float d = length(g + 0.5 + 0.42 * sin(t + 6.2831 * hash2(ip + g)) - fp);
        if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) { f2 = d; }
      }
      return f2 - f1;
    }
    // where the two networks cross, the light focuses into bright knots
    float caustic(vec2 p, float t, float w) {
      float a = 1.0 - smoothstep(0.0, 0.2 * w, cells(p, t));
      float b = 1.0 - smoothstep(0.0, 0.12 * w, cells(p * 1.7 + 3.1, t * 1.2));
      return a * a * 0.6 + b * b * 0.3 + a * b * 1.1;
    }
    void main() {
      float aspect = res.x / res.y;
      float depth = mix(0.58, 1.0, uv.y); // the floor recedes toward the top
      vec2 q = vec2((uv.x - mix(0.62, 0.5, shade)) * aspect, uv.y) / depth * scale;

      vec2 rp = vec2((uv.x - ripple.z) * aspect, uv.y - ripple.w);
      float ring = (length(rp) - ripple.x * 0.75) * 12.0;
      float pulse = exp(-ring * ring) * ripple.y * exp(-ripple.x * 1.1);
      q += normalize(rp + 1e-4) * pulse * 0.6;

      vec2 w1 = vec2(noise(q * 0.55 + phase * 0.21), noise(q * 0.55 - phase * 0.17 + 7.3)) - 0.5;
      vec2 w2 = vec2(noise(q * 1.8 + phase * 0.4), noise(q * 1.8 - phase * 0.35 + 3.7)) - 0.5;
      vec2 qw = q + w1 * 0.9 + w2 * 0.45;
      float width = mix(0.6, 1.6, noise(q * 0.8 - phase * 0.1));
      vec3 c = vec3(caustic(qw + vec2(0.02, 0.0), phase, width), caustic(qw, phase, width), caustic(qw - vec2(0.02, 0.0), phase, width));

      vec2 tile = fract(q * 1.6 + w1 * 0.12), e = min(tile, 1.0 - tile);
      float grout = 1.0 - smoothstep(0.0, 0.03, min(e.x, e.y));

      // shade 0: darker on the left where the headline sits; shade 1: a soft vignette
      float textLit = smoothstep(0.0, 0.8, uv.x) * mix(0.75, 1.0, uv.y);
      // a shaded pocket under a small-text card so its copy stays legible over the brightest lines
      textLit *= 1.0 - pocket.z * smoothstep(0.55, 0.0, length((uv - pocket.xy) * vec2(1.4, 2.2)));
      vec2 vg = (uv - 0.5) * vec2(1.1, 1.3);
      float evenLit = 0.62 * (1.0 - 0.6 * dot(vg, vg)) * mix(0.8, 1.0, uv.y);

      vec3 col = deep * (1.1 + 0.4 * noise(q * 0.3 + w1)) * (1.0 - grout * 0.22);
      col += light * c * (0.7 + pulse * 0.6) * bright;
      col *= mix(textLit, evenLit, shade);
      col = base + col * (1.0 - base);
      float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
      gl_FragColor = vec4(col + (n - 0.5) / 255.0, 1.0); // dither so the dark gradients never band
    }`

  const compile = (type, src) => {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    return s
  }
  const prog = gl.createProgram()
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const u = {}
  for (const k of ["res", "phase", "scale", "bright", "shade", "deep", "light", "base", "ripple", "pocket"]) u[k] = gl.getUniformLocation(prog, k)
  gl.uniform3fv(u.base, options.base || [0.016, 0.039, 0.043])
  gl.uniform3f(u.pocket, 0, 0, 0)

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches
  let active = options.look || 0
  const clone = (l) => ({ ...l, deep: [...l.deep], light: [...l.light] })
  const now = clone(looks[active])
  let shadeTarget = options.shade || 0
  let shade = shadeTarget
  let phase = 4
  let rippleAge = 10
  let rippleAt = [0.6, 0.5]
  let paused = false
  let hidden = document.hidden

  function draw() {
    gl.uniform1f(u.phase, phase)
    gl.uniform1f(u.scale, now.scale)
    gl.uniform1f(u.bright, now.bright)
    gl.uniform1f(u.shade, shade)
    gl.uniform3fv(u.deep, now.deep)
    gl.uniform3fv(u.light, now.light)
    gl.uniform4f(u.ripple, rippleAge, still ? 0 : 1, rippleAt[0], rippleAt[1])
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }

  function resize() {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    // soft lines: 1.5x is plenty on 3x screens, phones get 1x
    const dpr = Math.min(devicePixelRatio || 1, w < 768 ? 1 : 1.5)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(u.res, canvas.width, canvas.height)
    draw()
  }

  let raf = 0
  let last = 0
  function tick(t) {
    raf = requestAnimationFrame(tick)
    const dt = Math.min(0.05, (t - (last || t)) / 1000)
    last = t
    if (paused || hidden) return
    const target = looks[active]
    const k = still ? 1 : 1 - Math.exp(-dt * 2.6) // frame-rate independent easing
    for (let i = 0; i < 3; i++) {
      now.deep[i] += (target.deep[i] - now.deep[i]) * k
      now.light[i] += (target.light[i] - now.light[i]) * k
    }
    for (const key of ["scale", "speed", "bright"]) now[key] += (target[key] - now[key]) * k
    shade += (shadeTarget - shade) * (still ? 1 : 1 - Math.exp(-dt * 3))
    if (!still) phase += dt * now.speed // integrate speed so a speed change never jumps
    rippleAge += dt
    draw()
  }

  const onVisibility = () => (hidden = document.hidden)
  document.addEventListener("visibilitychange", onVisibility)
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  resize()
  raf = requestAnimationFrame(tick)

  return {
    get look() {
      return active
    },
    setLook(i, at) {
      if (i === active || !looks[i]) return
      active = i
      if (at) this.ripple(at)
      if (still) Object.assign(now, clone(looks[i])), draw()
    },
    setShade(s) {
      shadeTarget = s
      if (still) (shade = s), draw()
    },
    ripple(at = [0.5, 0.5]) {
      rippleAge = 0
      rippleAt = at
    },
    setPocket(at, strength = 0.72) {
      gl.uniform3f(u.pocket, at ? at[0] : 0, at ? at[1] : 0, at ? strength : 0)
      draw()
    },
    setPaused(p) {
      paused = p
    },
    destroy() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
    },
  }
}
