const root = document.documentElement
try {
  if (localStorage.getItem('theme') === 'dark') root.dataset.theme = 'dark'
} catch {
  // Storage may be disabled in a private window.
}

document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('theme')
  function updateButton() {
    const dark = root.dataset.theme === 'dark'
    toggle.setAttribute('aria-pressed', String(dark))
    toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode'
  }
  updateButton()
  toggle.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
    updateButton()
    window.dispatchEvent(new Event('themechange'))
    try {
      localStorage.setItem('theme', root.dataset.theme)
    } catch {
      // Keep the selected theme for this page.
    }
  })
})
