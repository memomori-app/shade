import { useEffect, useRef } from 'react'

type Caret = { node: Node; offset: number }

function caretAt(x: number, y: number): Caret | null {
  if (document.caretPositionFromPoint) {
    const caret = document.caretPositionFromPoint(x, y)
    return caret && { node: caret.offsetNode, offset: caret.offset }
  }
  const range = document.caretRangeFromPoint?.(x, y)
  return range
    ? { node: range.startContainer, offset: range.startOffset }
    : null
}

function nearestCaret(element: HTMLElement, x: number, y: number) {
  const { left, top, right, bottom } = element.getBoundingClientRect()
  const caret = caretAt(
    Math.min(Math.max(x, left + 1), right - 1),
    Math.min(Math.max(y, top + 1), bottom - 1),
  )
  return caret && element.contains(caret.node) ? caret : null
}

export function hasSelectionIn(element: HTMLElement): boolean {
  const selection = window.getSelection()
  return Boolean(
    selection &&
    !selection.isCollapsed &&
    element.contains(selection.anchorNode),
  )
}

export function useContainedSelection(onDragOut: () => void) {
  const stop = useRef<(() => void) | null>(null)

  useEffect(() => () => stop.current?.(), [])

  function onPointerDown(event: React.PointerEvent<HTMLElement>) {
    if (event.button !== 0 || event.pointerType === 'touch') return
    stop.current?.()
    const element = event.currentTarget
    const listeners = new AbortController()
    const { signal } = listeners
    let pointer = { x: event.clientX, y: event.clientY }
    let inside: Caret | null = null
    let frame = requestAnimationFrame(contain)

    function clamp() {
      const selection = window.getSelection()
      const { anchorNode, anchorOffset, focusNode, focusOffset } =
        selection ?? {}
      if (!selection || !anchorNode || !element.contains(anchorNode)) return
      if (focusNode && element.contains(focusNode)) {
        inside = { node: focusNode, offset: focusOffset ?? 0 }
        return
      }
      const caret = nearestCaret(element, pointer.x, pointer.y) ?? inside
      if (!caret) return
      selection.setBaseAndExtent(
        anchorNode,
        anchorOffset ?? 0,
        caret.node,
        caret.offset,
      )
    }

    function contain() {
      clamp()
      frame = requestAnimationFrame(contain)
    }

    function end(event: PointerEvent) {
      listeners.abort()
      requestAnimationFrame(() => {
        stop.current?.()
        clamp()
        if (!element.contains(event.target as Node) && !hasSelectionIn(element))
          onDragOut()
      })
    }

    stop.current = () => {
      listeners.abort()
      cancelAnimationFrame(frame)
      stop.current = null
    }
    window.addEventListener(
      'pointermove',
      (event) => {
        pointer = { x: event.clientX, y: event.clientY }
      },
      { signal },
    )
    window.addEventListener('pointerup', end, { signal })
    window.addEventListener('pointercancel', end, { signal })
  }

  return {
    onPointerDown,
    isSelecting: (element: HTMLElement) =>
      stop.current !== null || hasSelectionIn(element),
  }
}
