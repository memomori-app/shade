import { Annotation, type EditorState } from '@codemirror/state'
import { EditorView, ViewPlugin, type ViewUpdate } from '@codemirror/view'
import { nearestScroller } from '@memomori-app/shade/core/utils/nearest-scroller'
import type { BlockField } from '@memomori-app/shade/markdown/lib/codemirror/live-view/blocks'
import { revealChanged } from '@memomori-app/shade/markdown/lib/codemirror/live-view/reveal'

const HOLD_MS = 1000
const READER_EVENTS = ['wheel', 'pointerdown', 'keydown'] as const

export const clickedAt = Annotation.define<number>()

type Edge = 'top' | 'bottom'
type Hold = { y: number; pos: number; read: () => number | null }

function boxAt(view: EditorView, pos: number, edge: Edge) {
  const { node, offset } = view.domAtPos(pos, edge === 'top' ? 1 : -1)
  const child: Node | null | undefined =
    node === view.contentDOM
      ? node.childNodes[edge === 'top' ? offset : offset - 1]
      : node
  const el = child instanceof Element ? child : child?.parentElement
  const box = el?.closest('.cm-line') ?? el
  return box && !box.classList.contains('cm-gap')
    ? box.getBoundingClientRect()[edge]
    : null
}

function scrollerOf({ scrollDOM }: EditorView): Element {
  if (scrollDOM.scrollHeight > scrollDOM.clientHeight) return scrollDOM
  return (
    nearestScroller(scrollDOM) ??
    document.scrollingElement ??
    document.documentElement
  )
}

function visibleBand(view: EditorView) {
  const scroller = scrollerOf(view)
  const box = scroller.getBoundingClientRect()
  let top = 0
  let bottom = 0
  for (const margins of view.state.facet(EditorView.scrollMargins)) {
    const margin = margins(view)
    top = Math.max(top, margin?.top ?? 0)
    bottom = Math.max(bottom, margin?.bottom ?? 0)
  }
  return {
    top: Math.max(box.top, 0) + top,
    bottom:
      Math.min(box.top + scroller.clientHeight, window.innerHeight) - bottom,
  }
}

function heldPlace(state: EditorState, before: EditorState, field: BlockField) {
  const { head } = state.selection.main
  const { from, to } = state.doc.lineAt(head)
  const block = state
    .field(field)
    .blocks.find((span) => span.from <= head && head <= span.to)
  if (!block) return { pos: from, edge: 'top' as const }
  const climbs = head < before.selection.main.head && from > block.from
  return climbs && to === block.to
    ? { pos: block.to, edge: 'bottom' as const }
    : { pos: block.from, edge: 'top' as const }
}

export function steadyScroll(field: BlockField) {
  return ViewPlugin.define((view) => {
    let active: (Hold & { stop: () => void }) | null = null

    function release() {
      if (!active) return
      const current = active
      active = null
      current.stop()
    }

    function settle() {
      if (!active || !view.dom.isConnected) return
      for (let i = 0; active && i < 3; i++) {
        view.requestMeasure()
        view.coordsAtPos(view.state.selection.main.head)
        const y =
          active.read() ?? view.lineBlockAt(active.pos).top + view.documentTop
        if (Math.abs(y - active.y) <= 0.5) return
        scrollerOf(view).scrollTop += y - active.y
      }
    }

    function start(next: Hold) {
      release()
      const controller = new AbortController()
      const { signal } = controller
      const resized = new ResizeObserver(settle)
      resized.observe(view.contentDOM)
      const timer = setTimeout(release, HOLD_MS)
      for (const type of READER_EVENTS)
        document.addEventListener(type, release, {
          capture: true,
          passive: true,
          signal,
        })
      window.addEventListener('resize', release, { signal })
      active = {
        ...next,
        stop() {
          controller.abort()
          resized.disconnect()
          clearTimeout(timer)
        },
      }
    }

    function inView(y: number, edge: Edge) {
      const band = visibleBand(view)
      const line = view.defaultLineHeight
      return edge === 'top'
        ? Math.max(band.top, Math.min(y, band.bottom - line))
        : Math.max(band.top + line, Math.min(y, band.bottom))
    }

    function holdClick(y: number, pos: number) {
      const half = view.defaultLineHeight / 2
      start({
        y: inView(y - half, 'top') + half,
        pos,
        read() {
          const caret = view.coordsAtPos(pos)
          return caret && (caret.top + caret.bottom) / 2
        },
      })
    }

    function holdCaret({ state, startState, transactions }: ViewUpdate) {
      release()
      const { pos, edge } = heldPlace(state, startState, field)
      const y = boxAt(view, pos, edge)
      if (y === null) return
      const seen = inView(y, edge)
      const follows = transactions.some(
        (tr) => tr.scrollIntoView || tr.isUserEvent('select'),
      )
      if (seen === y || follows)
        start({ y: seen, pos, read: () => boxAt(view, pos, edge) })
    }

    return {
      update(update) {
        const { state, startState, docChanged, transactions } = update
        if (docChanged) return release()
        const clicked = transactions
          .map((tr) => tr.annotation(clickedAt))
          .find((y) => y !== undefined)
        const { head } = state.selection.main
        const swapped =
          (update.selectionSet || revealChanged(startState, state)) &&
          startState.field(field).decorations !== state.field(field).decorations
        if (clicked !== undefined) holdClick(clicked, head)
        else if (swapped && (update.selectionSet || !active)) holdCaret(update)
        if (swapped && active) queueMicrotask(settle)
      },
      destroy: release,
    }
  })
}
