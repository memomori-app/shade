import { act, renderHook } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { useKeyboardViewportHeight } from '@memomori-app/shade/core/hooks/use-keyboard-viewport-height'

const LAYOUT_HEIGHT = 800

// jsdom has no visualViewport, so stand one up and drive it by hand.
class FakeViewport extends EventTarget {
  height = LAYOUT_HEIGHT
  offsetTop = 0
  scale = 1

  set({ height, offsetTop, scale }: Partial<FakeViewport>) {
    if (height !== undefined) this.height = height
    if (offsetTop !== undefined) this.offsetTop = offsetTop
    if (scale !== undefined) this.scale = scale
    act(() => {
      this.dispatchEvent(new Event('resize'))
    })
  }
}

function setup() {
  const viewport = new FakeViewport()
  Object.defineProperty(window, 'visualViewport', {
    value: viewport,
    configurable: true,
    writable: true,
  })
  window.innerHeight = LAYOUT_HEIGHT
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
