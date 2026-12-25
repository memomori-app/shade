import { cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { LoadMoreSentinel } from '@memomori-app/shade/core/components/molecules/load-more-sentinel'

type ObserverCallback = (entries: { isIntersecting: boolean }[]) => void

let observers: { callback: ObserverCallback; disconnect: () => void }[] = []

beforeEach(() => {
  observers = []
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      callback: ObserverCallback
      constructor(callback: ObserverCallback) {
        this.callback = callback
        observers.push({ callback, disconnect: () => this.disconnect() })
      }
      observe() {}
      disconnect = vi.fn()
      unobserve() {}
      takeRecords() {
        return []
      }
    },
  )
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function intersect() {
  for (const observer of observers)
    observer.callback([{ isIntersecting: true }])
}

describe('LoadMoreSentinel', () => {
  test('renders nothing when there is no next page and nothing in flight', () => {
    const { container } = render(
      <LoadMoreSentinel
        hasNextPage={false}
        isFetchingNextPage={false}
        onLoadMore={() => {}}
      />,
    )
    expect(container.firstChild).toBeNull()
    expect(observers).toHaveLength(0)
  })

  test('loads more when the sentinel scrolls into view', () => {
    const onLoadMore = vi.fn()
    render(
      <LoadMoreSentinel
        hasNextPage
        isFetchingNextPage={false}
        onLoadMore={onLoadMore}
      />,
    )

    intersect()
    expect(onLoadMore).toHaveBeenCalledTimes(1)
  })

  test('keeps one observer across re-renders with a fresh callback identity', () => {
    // Callers pass an inline arrow. Depending on its identity would tear down and
    // re-create the observer every render, and a sentinel already in view would
    // re-fire the moment it was re-observed.
    const { rerender } = render(
      <LoadMoreSentinel
        hasNextPage
        isFetchingNextPage={false}
        onLoadMore={() => {}}
      />,
    )
    expect(observers).toHaveLength(1)

    rerender(
      <LoadMoreSentinel
        hasNextPage
        isFetchingNextPage={false}
        onLoadMore={() => {}}
      />,
    )
    rerender(
      <LoadMoreSentinel
        hasNextPage
        isFetchingNextPage={false}
        onLoadMore={() => {}}
      />,
    )

    expect(observers).toHaveLength(1)
  })

  test('calls the latest callback, not the one captured when it was observed', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { rerender } = render(
      <LoadMoreSentinel
        hasNextPage
        isFetchingNextPage={false}
        onLoadMore={first}
      />,
    )

    rerender(
      <LoadMoreSentinel
        hasNextPage
        isFetchingNextPage={false}
        onLoadMore={second}
      />,
    )
    intersect()

    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })

  test('reads the in-flight flag at intersection time', () => {
    const onLoadMore = vi.fn()
    const { rerender } = render(
      <LoadMoreSentinel
        hasNextPage
        isFetchingNextPage={false}
        onLoadMore={onLoadMore}
      />,
    )

    rerender(
      <LoadMoreSentinel
        hasNextPage
        isFetchingNextPage
        onLoadMore={onLoadMore}
      />,
    )
    intersect()

    expect(onLoadMore).not.toHaveBeenCalled()
  })
})
