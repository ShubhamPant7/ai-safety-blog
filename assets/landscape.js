// The back edge of the waves doubles as the sun's loss curve.
const canvas = document.querySelector('.hero canvas')
const ctx = canvas.getContext('2d')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const mobile = matchMedia('(max-width: 760px)')
const pointer = { x: .5, y: .5, strength: 0 }
const target = { ...pointer }
let width, height, shoreline, center, span, radius, base
let frame
let phase = 0
let lastTime = 0
let sun = -.052

function resize() {
  width = canvas.clientWidth
  height = canvas.clientHeight
  const scale = Math.min(devicePixelRatio, 2)
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  ctx.scale(scale, scale)

  const intro = canvas.previousElementSibling.getBoundingClientRect()
  const space = canvas.getBoundingClientRect().bottom - intro.bottom
  shoreline = mobile.matches ? height * .47 : Math.min(space - 46, height * .26)
  center = mobile.matches ? width * .54 : width / 2 + intro.width * .22
  span = Math.min(width, 1400)
  radius = Math.min(height * .205, width * .113, 134)
  base = height - Math.min(32, height * .09)
  draw()
}

function clamp(value, low, high) {
  return Math.max(low, Math.min(high, value))
}

function waveHeight(u, depth) {
  const shift = (pointer.x - .5) * .18 * pointer.strength
  const drift = .018 * Math.sin(phase + depth * 3)
  const v = u - shift - drift
  const swell = Math.sin(14 * v - phase + depth * 2)
  const near = Math.exp(-(((v + .105 - depth * .15) / .115) ** 2))
  const far = Math.exp(-(((v - .23) / .13) ** 2))
  const rise = mobile.matches ? 1 : clamp((u + .21) / .15, 0, 1)
  const ridge = (height * .6 - shoreline) * (near + .86 * far) * rise ** 2 * (3 - 2 * rise)
  const distance = u - (pointer.x * width - center) / span
  const ripple = Math.exp(-((distance / .115) ** 2)) * pointer.strength
  const lift = ripple * (.95 - pointer.y) * (shoreline * .28 + ridge * .32)
  const coast = shoreline * (.63 + .16 * swell)
  return (coast + ridge + lift) * (1 - depth) + 4 * swell
}

function animate(time) {
  const dt = lastTime ? Math.min(time - lastTime, 50) / 1000 : 0
  lastTime = time
  phase += dt * .38
  for (const key of ['x', 'y', 'strength']) {
    pointer[key] += (target[key] - pointer[key]) * (1 - Math.exp(-9 * dt))
  }

  // Estimate the local slope and take a downhill step in normalized coordinates.
  const step = .001
  const slope = (waveHeight(sun + step, 0) - waveHeight(sun - step, 0)) / (2 * step * height)
  const limit = (width - center - radius - 8) / span
  sun = clamp(sun - dt * clamp(.095 * slope, -.24, .24), -.055, Math.min(.185, limit))
  draw()
  frame = requestAnimationFrame(animate)
}

function draw() {
  const styles = getComputedStyle(document.body)
  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = '#ff7137'
  ctx.beginPath()
  const sunY = Math.max(radius + 10, base - waveHeight(sun, 0) - radius * .86)
  ctx.arc(center + sun * span, sunY, radius, 0, 2 * Math.PI)
  ctx.fill()

  ctx.strokeStyle = styles.getPropertyValue('--blue').trim()
  ctx.fillStyle = styles.backgroundColor
  ctx.lineWidth = 1.15
  const rows = Math.min(44, Math.max(20, Math.round(shoreline / 3.5)))
  for (let row = 0; row < rows; row++) {
    const depth = row / (rows - 1)
    ctx.beginPath()
    for (let x = 0; x <= width + 4; x += 4) {
      ctx.lineTo(x, base - waveHeight((x - center) / span, depth))
    }
    ctx.stroke()
    ctx.lineTo(width + 4, height)
    ctx.lineTo(0, height)
    ctx.fill()
  }
}

function updateMotion() {
  cancelAnimationFrame(frame)
  lastTime = 0
  if (motion.matches) {
    pointer.strength = 0
    sun = .065
    draw()
  } else if (!document.hidden) {
    frame = requestAnimationFrame(animate)
  }
}

function release() {
  target.strength = 0
}

window.addEventListener('pointermove', event => {
  if (motion.matches) return
  const rect = canvas.getBoundingClientRect()
  target.x = clamp((event.clientX - rect.left) / width, 0, 1)
  target.y = clamp((event.clientY - rect.top) / height, 0, 1)
  target.strength = 1
})
document.documentElement.addEventListener('pointerleave', release)
window.addEventListener('pointercancel', release)
window.addEventListener('pointerup', event => {
  if (event.pointerType === 'touch') release()
})
window.addEventListener('blur', release)

const observer = new ResizeObserver(resize)
observer.observe(canvas)
observer.observe(canvas.previousElementSibling)
window.addEventListener('themechange', draw)
motion.addEventListener('change', updateMotion)
document.addEventListener('visibilitychange', updateMotion)
resize()
updateMotion()
