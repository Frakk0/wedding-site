// Debug mode: open any page with ?debug to show the colour pickers.
// It stays on while navigating in the same tab; ?debug=off turns it off.
const DEBUG_KEY = 'debug-mode'

export async function initDebug() {
  const param = new URLSearchParams(window.location.search).get('debug')

  if (param === 'off') {
    sessionStorage.removeItem(DEBUG_KEY)
  } else if (param !== null) {
    sessionStorage.setItem(DEBUG_KEY, 'on')
  }

  if (!sessionStorage.getItem(DEBUG_KEY)) {
    return
  }

  // Loaded on demand so guests never download it
  const { initColorPanel } = await import('./debug-colors.js')
  initColorPanel()
}
