import { act } from '@testing-library/react'
import { onTestFinished } from 'vitest'

export class FakeViewport extends EventTarget {
  height = window.innerHeight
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

export function fakeVisualViewport() {
  const real = Object.getOwnPropertyDescriptor(window, 'visualViewport')!
  const viewport = new FakeViewport()
  Object.defineProperty(window, 'visualViewport', {
    value: viewport,
    configurable: true,
    writable: true,
  })
  onTestFinished(() => {
    Object.defineProperty(window, 'visualViewport', real)
  })
  return viewport
}
