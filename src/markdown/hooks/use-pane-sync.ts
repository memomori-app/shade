import { useEffect, useRef } from 'react'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import { foldEffect, unfoldEffect } from '@codemirror/language'
import { EditorView, type ViewUpdate } from '@codemirror/view'
import { liveUpdateCompartment } from '@memomori-app/shade/markdown/lib/codemirror/base-extensions'
import {
  setSyncHighlight,
  syncHighlight,
} from '@memomori-app/shade/markdown/lib/codemirror/sync-highlight'
import { editorSyncAnnotation } from '@memomori-app/shade/markdown/lib/codemirror/sync-annotation'
import {
  scrollPreviewToLine,
  scrolls,
  buildAnchors,
  interpolateScroll,
  type Anchor,
} from '@memomori-app/shade/markdown/lib/scroll-sync'

const SCROLL_INPUT_EVENTS = [
  'wheel',
  'touchstart',
  'pointerdown',
  'keydown',
] as const

function movesLines({ transactions }: ViewUpdate) {
  return transactions.some(
    ({ reconfigured, effects }) =>
      reconfigured ||
      effects.some(
        (effect) => effect.is(foldEffect) || effect.is(unfoldEffect),
      ),
  )
}

function showsCaret({ state, view }: ViewUpdate) {
  const { head } = state.selection.main
  return head >= view.viewport.from && head <= view.viewport.to
}

export type PaneSyncOptions = {
  active: boolean
  viewRef: React.RefObject<EditorView | null>
  previewRef: React.RefObject<HTMLElement | null>
  viewMounted: boolean
  onEdit?: () => void
  anchorsRef?: React.RefObject<Anchor[] | null>
  content?: string
  ignoreClick?: (target: Element) => boolean
  fileKey: string
}

export function usePaneSync({
  active,
  viewRef,
  previewRef,
  viewMounted,
  onEdit,
  anchorsRef: givenAnchorsRef,
  content,
  ignoreClick,
  fileKey,
}: PaneSyncOptions) {
  const onEditRef = useLatest(onEdit)
  const ignoreClickRef = useLatest(ignoreClick)
  const lastCursorLineRef = useRef(-1)
  const ownAnchorsRef = useRef<Anchor[] | null>(null)
  const anchorsRef = givenAnchorsRef ?? ownAnchorsRef
  const followEditorRef = useRef(() => {})

  useEffect(() => {
    if (!active || !viewRef.current) return

    let cursorResetTimeout: ReturnType<typeof setTimeout>
    let scrollRaf = 0
    let previewScrollRaf = 0
    let highlightTimer: ReturnType<typeof setTimeout> | undefined
    let cursorScrolling = false
    let scrollDriver: 'editor' | 'preview' = 'editor'

    const listener = EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        onEditRef.current?.()
        return
      }
      if (movesLines(update)) invalidateAnchors()
      if (update.heightChanged) {
        invalidateAnchors()
        if (scrollDriver === 'preview') followPreview()
        else followEditor()
      }
      if (
        update.selectionSet &&
        showsCaret(update) &&
        !update.transactions.some((tr) => tr.annotation(editorSyncAnnotation))
      ) {
        cursorScrolling = true
        clearTimeout(cursorResetTimeout)
        cursorResetTimeout = setTimeout(() => {
          cursorScrolling = false
        }, 150)

        const line =
          update.state.doc.lineAt(update.state.selection.main.head).number - 1
        if (line !== lastCursorLineRef.current) {
          lastCursorLineRef.current = line
          if (previewRef.current)
            scrollPreviewToLine(previewRef.current, line, true)
        }
      }
    })

    const invalidateAnchors = () => {
      anchorsRef.current = null
    }
    let observed: HTMLElement | null = null
    const resizeObserver = new ResizeObserver(invalidateAnchors)
    const observePreview = (container: HTMLElement) => {
      if (observed === container) return
      resizeObserver.disconnect()
      observed = container
      invalidateAnchors()
      resizeObserver.observe(container)
      resizeObserver.observe(view.scrollDOM)
    }
    const view = viewRef.current
    if (previewRef.current) observePreview(previewRef.current)

    const scrollDOM = view.scrollDOM
    const inPreview = (target: EventTarget | null) =>
      target instanceof Node && !!previewRef.current?.contains(target)

    const onLoad = ({ target }: Event) => {
      if (inPreview(target)) invalidateAnchors()
    }
    document.addEventListener('load', onLoad, true)

    const anchorsOf = (container: HTMLElement) => {
      observePreview(container)
      anchorsRef.current ??= buildAnchors(container, view)
      return anchorsRef.current
    }

    const claimScroll = ({ target }: Event) => {
      if (target instanceof Node && view.dom.contains(target)) {
        scrollDriver = 'editor'
      } else if (inPreview(target)) scrollDriver = 'preview'
    }
    for (const type of SCROLL_INPUT_EVENTS) {
      document.addEventListener(type, claimScroll, {
        capture: true,
        passive: true,
      })
    }

    const followEditor = () => {
      if (cursorScrolling) return
      if (scrollDriver !== 'editor') return
      cancelAnimationFrame(scrollRaf)
      scrollRaf = requestAnimationFrame(() => {
        const container = previewRef.current
        if (!container) return
        container.scrollTop = interpolateScroll(
          anchorsOf(container),
          scrollDOM.scrollTop,
          'editorTop',
        )
      })
    }
    scrollDOM.addEventListener('scroll', followEditor, { passive: true })
    followEditorRef.current = followEditor

    const followPreview = () => {
      cancelAnimationFrame(previewScrollRaf)
      previewScrollRaf = requestAnimationFrame(() => {
        const container = previewRef.current
        if (!container || scrollDriver !== 'preview') return
        scrollDOM.scrollTop = interpolateScroll(
          anchorsOf(container),
          container.scrollTop,
          'previewTop',
        )
      })
    }

    const onPreviewScroll = (event: Event) => {
      const container = previewRef.current
      if (!container || !scrolls(event, container)) return
      if (scrollDriver === 'preview') followPreview()
    }
    document.addEventListener('scroll', onPreviewScroll, {
      capture: true,
      passive: true,
    })

    const onPreviewClick = (event: MouseEvent) => {
      if (!inPreview(event.target)) return
      if (ignoreClickRef.current?.(event.target as Element)) return
      const block = (event.target as Element).closest<HTMLElement>(
        '[data-source-line-start]',
      )
      if (!block || !previewRef.current!.contains(block)) return
      const { doc } = view.state
      const start = Number(block.dataset.sourceLineStart)
      const end = Number(block.dataset.sourceLineEnd ?? start)
      if (start >= doc.lines) return
      const from = doc.line(start + 1).from
      const to = doc.line(Math.min(end + 1, doc.lines)).from
      view.dispatch({
        effects: [
          EditorView.scrollIntoView(from, { y: 'nearest' }),
          setSyncHighlight.of({ from, to }),
        ],
      })
      clearTimeout(highlightTimer)
      highlightTimer = setTimeout(() => {
        view.dispatch({ effects: setSyncHighlight.of(null) })
      }, 800)
    }
    document.addEventListener('click', onPreviewClick)

    view.dispatch({
      effects: liveUpdateCompartment.reconfigure([listener, syncHighlight]),
    })
    return () => {
      clearTimeout(cursorResetTimeout)
      cancelAnimationFrame(scrollRaf)
      cancelAnimationFrame(previewScrollRaf)
      clearTimeout(highlightTimer)
      for (const type of SCROLL_INPUT_EVENTS) {
        document.removeEventListener(type, claimScroll, { capture: true })
      }
      document.removeEventListener('scroll', onPreviewScroll, { capture: true })
      document.removeEventListener('click', onPreviewClick)
      resizeObserver.disconnect()
      document.removeEventListener('load', onLoad, true)
      scrollDOM.removeEventListener('scroll', followEditor)
      followEditorRef.current = () => {}
      lastCursorLineRef.current = -1
      viewRef.current?.dispatch({
        effects: liveUpdateCompartment.reconfigure([]),
      })
    }
  }, [active, viewMounted, fileKey])

  useEffect(() => {
    anchorsRef.current = null
  }, [content, anchorsRef])

  const drawn = active && viewMounted && Boolean(content)
  useEffect(() => {
    if (drawn) followEditorRef.current()
  }, [drawn, fileKey])
}
