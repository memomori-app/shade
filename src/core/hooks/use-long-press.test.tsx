import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { useLongPress } from '@memomori-app/shade/core/hooks/use-long-press'

type Opts = Parameters<typeof useLongPress>[1]

function pointer(
  overrides: { pointerType?: string; clientX?: number; clientY?: number } = {},
) {
  return {
    pointerType: 'touch',
    clientX: 0,
    clientY: 0,
    ...overrides,
  } as React.PointerEvent
}

function setup(options?: Opts) {
  const onLongPress = vi.fn()
  const view = renderHook(
    ({ opts }: { opts?: Opts }) => useLongPress(onLongPress, opts),
    { initialProps: { opts: options } },
  )
  return { ...view, onLongPress }
}

type Setup = ReturnType<typeof setup>

describe('useLongPress', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  test('fires after the delay and marks itself triggered', () => {
    const { result, onLongPress } = setup()

    act(() => result.current.handlers.onPointerDown(pointer()))
    act(() => {
      vi.advanceTimersByTime(499)
    })
    expect(onLongPress).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(onLongPress).toHaveBeenCalledTimes(1)
    expect(result.current.triggered).toBe(true)
  })

  test.each<{ name: string; options?: Opts; press: (view: Setup) => void }>([
    {
      name: 'a mouse press',
      press: ({ result }) =>
        result.current.handlers.onPointerDown(
          pointer({ pointerType: 'mouse' }),
        ),
    },
    {
      name: 'a disabled press',
      options: { enabled: false },
      press: ({ result }) => result.current.handlers.onPointerDown(pointer()),
    },
    {
      name: 'a drag past the move threshold',
      press: ({ result }) => {
        result.current.handlers.onPointerDown(pointer())
        result.current.handlers.onPointerMove(pointer({ clientX: 11 }))
      },
    },
    {
      name: 'lifting the finger early',
      press: ({ result }) => {
        result.current.handlers.onPointerDown(pointer())
        result.current.handlers.onPointerUp()
      },
    },
    {
      name: 'a cancelled pointer',
      press: ({ result }) => {
        result.current.handlers.onPointerDown(pointer())
        result.current.handlers.onPointerCancel()
      },
    },
    {
      name: 'unmounting mid-press',
      press: ({ result, unmount }) => {
        result.current.handlers.onPointerDown(pointer())
        unmount()
      },
    },
  ])('$name never long-presses', ({ options, press }) => {
    const view = setup(options)

    act(() => press(view))
    act(() => {
      vi.advanceTimersByTime(2000)
    })

    expect(view.onLongPress).not.toHaveBeenCalled()
  })

  test('jitter inside the move threshold still long-presses', () => {
    const { result, onLongPress } = setup()

    act(() => result.current.handlers.onPointerDown(pointer()))
    act(() =>
      result.current.handlers.onPointerMove(
        pointer({ clientX: 6, clientY: 8 }),
      ),
    )
    act(() => {
      vi.advanceTimersByTime(500)
    })

    expect(onLongPress).toHaveBeenCalledTimes(1)
  })

  test('a move without a preceding press is ignored', () => {
    const { result, onLongPress } = setup()

    act(() => result.current.handlers.onPointerMove(pointer({ clientX: 500 })))
    act(() => result.current.handlers.onPointerDown(pointer()))
    act(() => {
      vi.advanceTimersByTime(500)
    })

    expect(onLongPress).toHaveBeenCalledTimes(1)
  })

  test('the next press clears the triggered flag', () => {
    const { result } = setup()

    act(() => result.current.handlers.onPointerDown(pointer()))
    act(() => {
      vi.advanceTimersByTime(500)
    })
    expect(result.current.triggered).toBe(true)

    act(() => result.current.handlers.onPointerDown(pointer()))
    expect(result.current.triggered).toBe(false)
  })

  test('a second press does not leave the first one timing', () => {
    const { result, onLongPress } = setup()

    act(() => result.current.handlers.onPointerDown(pointer()))
    act(() => {
      vi.advanceTimersByTime(300)
    })
    act(() => result.current.handlers.onPointerDown(pointer()))
    act(() => result.current.handlers.onPointerUp())
    act(() => {
      vi.advanceTimersByTime(2000)
    })

    expect(onLongPress).not.toHaveBeenCalled()
  })

  test.each([
    {
      name: 'the click it swallows',
      end: (view: Setup) => view.result.current.handlers.onClickCapture(),
    },
    {
      name: 'a cancelled pointer',
      end: (view: Setup) => view.result.current.handlers.onPointerCancel(),
    },
  ])(
    'a long press stops counting as triggered after $name, so a later keyboard click still lands',
    ({ end }) => {
      const view = setup()

      act(() => view.result.current.handlers.onPointerDown(pointer()))
      act(() => {
        vi.advanceTimersByTime(500)
      })
      expect(view.result.current.triggered).toBe(true)

      act(() => end(view))
      expect(view.result.current.triggered).toBe(false)
    },
  )

  test('honours a custom delay', () => {
    const { result, onLongPress } = setup({ delayMs: 1000 })

    act(() => result.current.handlers.onPointerDown(pointer()))
    act(() => {
      vi.advanceTimersByTime(999)
    })
    expect(onLongPress).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(onLongPress).toHaveBeenCalledTimes(1)
  })
})
