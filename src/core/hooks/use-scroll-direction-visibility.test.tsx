import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'
import { useScrollDirectionVisibility } from '@memomori-app/shade/core/hooks/use-scroll-direction-visibility'

afterEach(() => {
  cleanup()
  document.body.innerHTML = ''
})

function scroller({ scrollHeight = 1000, clientHeight = 400 } = {}) {
  const el = document.createElement('div')
  el.style.height = `${clientHeight}px`
  el.style.overflowY = 'auto'
  const content = document.createElement('div')
  content.style.height = `${scrollHeight}px`
  el.appendChild(content)
  document.body.appendChild(el)
  return {
    el,
    scrollTo(top: number) {
      el.scrollTop = top
      act(() => {
        el.dispatchEvent(new Event('scroll'))
      })
    },
  }
}

describe('useScrollDirectionVisibility', () => {
  test('hides on the way down and comes back on the way up', () => {
    const { result } = renderHook(() => useScrollDirectionVisibility())
    const box = scroller()
    expect(result.current).toBe(true)

    box.scrollTo(100)
    expect(result.current).toBe(false)

    box.scrollTo(60)
    expect(result.current).toBe(true)
  })

  test('movement below the threshold changes nothing', () => {
    const { result } = renderHook(() => useScrollDirectionVisibility())
    const box = scroller()

    box.scrollTo(100)
    expect(result.current).toBe(false)

    box.scrollTo(93)
    expect(result.current).toBe(false)
  })

  test('sub-threshold scrolls accumulate rather than being discarded', () => {
    const { result } = renderHook(() => useScrollDirectionVisibility())
    const box = scroller()

    box.scrollTo(100)
    expect(result.current).toBe(false)

    box.scrollTo(95)
    box.scrollTo(90)
    box.scrollTo(85)
    expect(result.current).toBe(true)
  })

  test('a container that cannot scroll always reports visible', () => {
    const { result } = renderHook(() => useScrollDirectionVisibility())
    const tall = scroller()
    const short = scroller({ scrollHeight: 300, clientHeight: 400 })

    tall.scrollTo(200)
    expect(result.current).toBe(false)

    short.scrollTo(500)
    expect(result.current).toBe(true)
  })

  test('reaching the top always shows again', () => {
    const { result } = renderHook(() => useScrollDirectionVisibility())
    const box = scroller()

    box.scrollTo(200)
    expect(result.current).toBe(false)

    box.scrollTo(0)
    expect(result.current).toBe(true)
  })

  test('each scroll container keeps its own baseline', () => {
    const { result } = renderHook(() => useScrollDirectionVisibility())
    const a = scroller()
    const b = scroller()

    a.scrollTo(500)
    expect(result.current).toBe(false)

    b.scrollTo(20)
    expect(result.current).toBe(false)

    b.scrollTo(5)
    expect(result.current).toBe(true)
  })

  test('a pinned button stays through a scroll down, and is still there once unpinned', () => {
    const { result, rerender } = renderHook(
      ({ pinned }) => useScrollDirectionVisibility(pinned),
      { initialProps: { pinned: true } },
    )
    const box = scroller()

    box.scrollTo(300)
    expect(result.current).toBe(true)

    rerender({ pinned: false })
    expect(result.current).toBe(true)

    box.scrollTo(400)
    expect(result.current).toBe(false)
  })

  test('unmounting stops tracking scrolls', () => {
    const { result, unmount } = renderHook(() => useScrollDirectionVisibility())
    const box = scroller()
    const last = result.current

    unmount()
    box.scrollTo(400)

    expect(result.current).toBe(last)
  })
})
