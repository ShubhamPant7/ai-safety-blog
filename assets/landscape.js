// Draw a slowly shifting ridgeline around a setting sun.
const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
canvas.width = 1240
canvas.height = 800
ctx.scale(2, 2)

function draw(time) {
  ctx.clearRect(0, 0, 620, 400)
  ctx.fillStyle = '#ff7137'
  ctx.beginPath()
  ctx.arc(368, 136, 105, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--blue').trim()
  ctx.fillStyle = getComputedStyle(document.body).backgroundColor
  ctx.lineWidth = 1.45
  for (let row = 0; row < 55; row++) {
    const depth = row / 54
    ctx.beginPath()
    for (let x = 0; x <= 620; x += 2) {
      const u = x / 620
      const peak = (center, width) => Math.exp(-(((u - center) / width) ** 2))
      const shift = 0.025 * Math.sin(time / 3000 + depth * 5)
      const hills = 144 * peak(.27 + depth * .32 + shift, .175)
                  + 106 * peak(.84 - depth * .13, .145)
      const y = 258 + 122 * depth - hills * (1 - depth)
              + 18 * Math.sin(10 * u + depth * 5) * (1 - depth)
      ctx.lineTo(x, y)
    }
    ctx.stroke()
    ctx.lineTo(620, 402)
    ctx.lineTo(0, 402)
    ctx.fill()
  }
}

let timer
function start() {
  clearInterval(timer)
  draw(0)
  if (!motion.matches && !document.hidden) {
    timer = setInterval(() => draw(performance.now()), 65)
  }
}
window.addEventListener('themechange', () => draw(motion.matches ? 0 : performance.now()))
motion.addEventListener('change', start)
document.addEventListener('visibilitychange', start)
start()
