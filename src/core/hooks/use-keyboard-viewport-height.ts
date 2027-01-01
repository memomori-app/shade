import { useSyncExternalStore } from 'react'

const MIN_KEYBOARD_HEIGHT = 60

export function keyboardViewportHeight(): number | null {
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
  return useSyncExternalStore(subscribe, keyboardViewportHeight, () => null)
}
