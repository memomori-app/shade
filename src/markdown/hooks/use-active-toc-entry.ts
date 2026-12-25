import { useCallback, useEffect, useState } from 'react'
import type { EditorView } from '@codemirror/view'
import type { TocEntry } from '@memomori-app/charon/toc'
import { previewHeadings } from '@memomori-app/shade/markdown/lib/preview-headings'

const ACTIVE_ZONE_PX = 96

export function activeZoneTop(element: Element) {
  return Math.max(element.getBoundingClientRect().top, 0) + ACTIVE_ZONE_PX
}

function activeIndexInPreview(container: HTMLElement, entries: TocEntry[]) {
  const headings = previewHeadings(container, entries)
  const top = activeZoneTop(container)
  let active = 0
  for (const [i, heading] of headings.entries()) {
    if (!heading) continue
    if (heading.getBoundingClientRect().top > top) break
    active = i
  }
  return active
}

function activeIndexInEditor(view: EditorView, entries: TocEntry[]) {
  const rect = view.scrollDOM.getBoundingClientRect()
  const pos = view.posAtCoords(
    { x: rect.left + 1, y: activeZoneTop(view.scrollDOM) },
    false,
  )
  const topLine = view.state.doc.lineAt(pos).number - 1
  let active = 0
  for (let i = 0; i < entries.length; i++) {
    if (entries[i].line > topLine) break
    active = i
  }
  return active
}

function useScrollTrackedIndex(measure: () => number | null, count: number) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (count === 0) return
    let raf = 0
    const update = () => {
      raf = 0
      const next = measure()
      if (next !== null) setIndex(next)
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }

    document.addEventListener('scroll', schedule, true)
    window.addEventListener('resize', schedule)
    update()
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('scroll', schedule, true)
      window.removeEventListener('resize', schedule)
    }
  }, [measure, count])

  return Math.min(index, count - 1)
}

export function useActiveTocEntry({
  entries,
  viewRef,
  previewRef,
  fromPreview,
}: {
  entries: TocEntry[]
  viewRef?: React.RefObject<EditorView | null>
  previewRef: React.RefObject<HTMLElement | null>
  fromPreview: boolean
}) {
  const measure = useCallback(() => {
    if (fromPreview) {
      const container = previewRef.current
      return container ? activeIndexInPreview(container, entries) : null
    }
    const view = viewRef?.current
    return view ? activeIndexInEditor(view, entries) : null
  }, [entries, fromPreview, previewRef, viewRef])

  return useScrollTrackedIndex(measure, entries.length)
}
