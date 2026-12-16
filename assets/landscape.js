// One continuous landscape, with a low shoreline under the introduction.
const canvas = document.querySelector('.hero canvas')
const ctx = canvas.getContext('2d')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const mobile = matchMedia('(max-width: 760px)')
let width, height, shoreline, sunX, radius
let frame
let phase = 0
let lastTime = 0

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
  sunX = mobile.matches ? width * .58 : width / 2 + intro.width * .25
  radius = Math.min(height * .245, width * .14, 145)
  draw()
}

function draw() {
  const styles = getComputedStyle(document.body)
  const base = height - Math.min(32, height * .09)
  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = '#ff7137'
  ctx.beginPath()
  ctx.arc(sunX, height * .42, radius, 0, 2 * Math.PI)
  ctx.fill()

  ctx.strokeStyle = styles.getPropertyValue('--blue').trim()
  ctx.fillStyle = styles.backgroundColor
  ctx.lineWidth = 1.15
  const rows = Math.min(44, Math.max(20, Math.round(shoreline / 3.5)))
  const span = Math.min(width, 1400)
  for (let row = 0; row < rows; row++) {
    const depth = row / (rows - 1)
    const drift = .035 * Math.sin(phase + depth * 3)
    ctx.beginPath()
    for (let x = 0; x <= width + 4; x += 4) {
      const u = (x - sunX) / span
      const swell = Math.sin(14 * u - phase + depth * 2)
      const near = Math.exp(-(((u + .105 - drift - depth * .15) / .115) ** 2))
      const far = Math.exp(-(((u - .23 + drift) / .13) ** 2))
      const rise = mobile.matches ? 1 : Math.min(1, Math.max(0, (u + .29) / .16))
      const ridge = (height * .64 - shoreline) * (near + .78 * far) * rise ** 2 * (3 - 2 * rise)
      const coast = shoreline * (.72 + .17 * swell)
      const y = base - (coast + ridge) * (1 - depth) - 4 * swell
      ctx.lineTo(x, y)
    }
    ctx.stroke()
    // Mask the sun and any more distant lines behind this ridge.
    ctx.lineTo(width + 4, height)
    ctx.lineTo(0, height)
    ctx.fill()
  }
}

function animate(time) {
  if (lastTime) phase += Math.min(time - lastTime, 50) * .00038
  lastTime = time
  draw()
  frame = requestAnimationFrame(animate)
}

function updateMotion() {
  cancelAnimationFrame(frame)
  lastTime = 0
  if (!motion.matches && !document.hidden) frame = requestAnimationFrame(animate)
}

const observer = new ResizeObserver(resize)
observer.observe(canvas)
observer.observe(canvas.previousElementSibling)
window.addEventListener('themechange', draw)
motion.addEventListener('change', updateMotion)
document.addEventListener('visibilitychange', updateMotion)
resize()
updateMotion()
