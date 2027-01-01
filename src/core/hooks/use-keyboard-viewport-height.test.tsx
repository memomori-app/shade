import { renderHook } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { useKeyboardViewportHeight } from '@memomori-app/shade/core/hooks/use-keyboard-viewport-height'
import { fakeVisualViewport } from '@memomori-app/shade/core/test-fixtures/keyboard'

const LAYOUT_HEIGHT = 800

function setup() {
  window.innerHeight = LAYOUT_HEIGHT
  const viewport = fakeVisualViewport()
  return { viewport, ...renderHook(() => useKeyboardViewportHeight()) }
}

describe('useKeyboardViewportHeight', () => {
  test('only an open keyboard reports the height still visible', () => {
    const { viewport, result } = setup()
    expect(result.current).toBe(null)

    viewport.set({ height: 500 })
    expect(result.current).toBe(500)

    viewport.set({ height: LAYOUT_HEIGHT })
    expect(result.current).toBe(null)
  })

  test('a viewport scrolled inside the layout viewport still reaches its bottom', () => {
    const { viewport, result } = setup()

    viewport.set({ height: 500, offsetTop: 100 })
    expect(result.current).toBe(600)
  })

  test('pinch zoom is not a keyboard', () => {
    const { viewport, result } = setup()

    viewport.set({ height: 400, scale: 2 })
    expect(result.current).toBe(null)
  })

  test('a sliver of covered viewport is browser chrome, not a keyboard', () => {
    const { viewport, result } = setup()

    viewport.set({ height: LAYOUT_HEIGHT - 20 })
    expect(result.current).toBe(null)
  })
})
