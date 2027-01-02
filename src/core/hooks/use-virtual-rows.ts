import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { nearestScroller } from '@memomori-app/shade/core/utils/nearest-scroller'

export type VirtualRows = {
  containerRef: React.RefObject<HTMLDivElement | null>
  items: ReturnType<ReturnType<typeof useVirtualizer>['getVirtualItems']> | null
  totalSize: number
  scrollMargin: number
  measureElement: (node: Element | null) => void
  scrollToIndex: (index: number) => void
  prefixCount: number | null
}

type Anchor = { element: HTMLElement; margin: number }

const PREFIX_ROWS = 20

export function useVirtualRows({
  count,
  estimateSize,
  overscan = 8,
  getItemKey,
}: {
  count: number
  estimateSize: number | ((index: number) => number)
  overscan?: number
  getItemKey?: (index: number) => string | number
}): VirtualRows {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [anchor, setAnchor] = useState<Anchor | null | undefined>(undefined)

  useEffect(() => {
    const container = containerRef.current
    const element = container && nearestScroller(container)
    if (!container || !element) {
      setAnchor(null)
      return
    }

    const measure = () => {
      if (element.clientHeight === 0) {
        setAnchor((current) => (current === undefined ? null : current))
        return
      }
      const margin = offsetWithin(container, element)
      setAnchor((current) =>
        current && current.element === element && current.margin === margin
          ? current
          : { element, margin },
      )
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    if (element.firstElementChild) observer.observe(element.firstElementChild)
    return () => observer.disconnect()
  }, [])

  const virtualizer = useVirtualizer({
    count,
    getScrollElement: () => anchor?.element ?? null,
    estimateSize:
      typeof estimateSize === 'number' ? () => estimateSize : estimateSize,
    scrollMargin: anchor?.margin ?? 0,
    overscan,
    getItemKey,
  })

  useLayoutEffect(() => {
    virtualizer.measure({ keepMeasured: true })
  }, [virtualizer, estimateSize])

  if (!anchor) {
    return {
      containerRef,
      items: null,
      totalSize: 0,
      scrollMargin: 0,
      measureElement: virtualizer.measureElement,
      scrollToIndex: () => {},
      prefixCount: anchor === undefined ? PREFIX_ROWS : null,
    }
  }

  return {
    containerRef,
    items: virtualizer.getVirtualItems(),
    totalSize: virtualizer.getTotalSize(),
    scrollMargin: anchor.margin,
    measureElement: virtualizer.measureElement,
    scrollToIndex: (index: number) =>
      virtualizer.scrollToIndex(index, { align: 'auto' }),
    prefixCount: null,
  }
}

function offsetWithin(node: HTMLElement, scrollElement: HTMLElement): number {
  return (
    node.getBoundingClientRect().top -
    scrollElement.getBoundingClientRect().top +
    scrollElement.scrollTop
  )
}
