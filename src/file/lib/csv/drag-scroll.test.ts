import { afterEach, expect, test, vi } from 'vitest'
import { scrollPastEdges } from '@memomori-app/shade/file/lib/csv/drag-scroll'

afterEach(() => {
  vi.restoreAllMocks()
  document.body.replaceChildren()
})

function scrolledAfter(frames: readonly number[]) {
  const scroller = document.createElement('div')
  scroller.style.cssText = 'width: 200px; height: 100px; overflow: auto'
  const table = document.createElement('table')
  table.style.cssText = 'width: 200px; height: 5000px'
  scroller.append(table)
  document.body.append(scroller)

  let next: FrameRequestCallback | undefined
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
    next = callback
    return 1
  })
  const stop = scrollPastEdges(scroller, table, () => {})
  const { left, bottom } = scroller.getBoundingClientRect()
  window.dispatchEvent(
    new MouseEvent('mousemove', { clientX: left + 50, clientY: bottom + 60 }),
  )
  for (const at of frames) next!(at)
  stop()
  return scroller.scrollTop
}

const oneSecond = (framesPerSecond: number) =>
  Array.from(
    { length: framesPerSecond + 1 },
    (_, frame) => (frame * 1000) / framesPerSecond,
  )

test.each([10, 30, 120])(
  'a drag scrolls as far at %i frames per second as at 60',
  (framesPerSecond) => {
    const usual = scrolledAfter(oneSecond(60))
    const scrolled = scrolledAfter(oneSecond(framesPerSecond))

    expect(usual).toBeGreaterThan(300)
    expect(Math.abs(scrolled - usual)).toBeLessThan(usual / 10)
  },
)

test('a drag goes on after two frames with the same time', () => {
  const smooth = scrolledAfter([0, 100, 200])

  expect(scrolledAfter([0, 0, 100, 100, 200])).toBe(smooth)
})
