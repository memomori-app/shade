import { useSyncExternalStore } from 'react'

// A soft keyboard shrinks the visual viewport, not the layout viewport, so
// `100vh` keeps sizing the app to the whole screen and hides its bottom rows.
const MIN_KEYBOARD_HEIGHT = 60

function getSnapshot(): number | null {
  const viewport = window.visualViewport
  if (!viewport || viewport.scale > 1) return null
  const visible = Math.round(viewport.height + viewport.offsetTop)
  const covered = window.innerHeight - visible
  return covered >= MIN_KEYBOARD_HEIGHT ? visible : null
}

function subscribe(onChange: () => void) {
  const viewport = window.visualViewport
  if (!viewport) return () => {}
  viewport.addEventListener('resize', onChange)
  viewport.addEventListener('scroll', onChange)
  return () => {
    viewport.removeEventListener('resize', onChange)
    viewport.removeEventListener('scroll', onChange)
  }
}

export function useKeyboardViewportHeight() {
  return useSyncExternalStore(subscribe, getSnapshot, () => null)
}
