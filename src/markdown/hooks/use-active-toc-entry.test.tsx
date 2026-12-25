import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import type { EditorView } from '@codemirror/view'
import { useActiveTocEntry } from '@memomori-app/shade/markdown/hooks/use-active-toc-entry'
import type { TocEntry } from '@memomori-app/charon/toc'

// The hook batches its measurements into a frame; run it inline.
beforeEach(() => {
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    cb(0)
    return 1
  })
  vi.stubGlobal('cancelAnimationFrame', () => {})
})

afterEach(() => {
  vi.unstubAllGlobals()
  cleanup()
  document.body.innerHTML = ''
})

const entries: TocEntry[] = [
  { level: 1, text: 'Intro', id: 'intro', line: 0 },
  { level: 2, text: 'Setup', id: 'setup', line: 20 },
  { level: 2, text: 'Deploy', id: 'deploy', line: 60 },
]

// jsdom has no layout, so every rect the hook reads is supplied by hand.
function stubTop(el: Element, top: number) {
  el.getBoundingClientRect = () => ({ top, left: 0 }) as DOMRect
}

function scroll(el: Element) {
  act(() => {
    el.dispatchEvent(new Event('scroll'))
  })
}

function previewPane(headingTops: number[], lines = [0, 20, 60]) {
  const container = document.createElement('div')
  stubTop(container, 0)
  for (const [i, top] of headingTops.entries()) {
    const heading = document.createElement('h2')
    heading.dataset.sourceLineStart = String(lines[i])
    stubTop(heading, top)
    container.appendChild(heading)
  }
  document.body.appendChild(container)
  return container
}

function renderPreview(container: HTMLDivElement) {
  return renderHook(() =>
    useActiveTocEntry({
      entries,
      viewRef: { current: null },
      previewRef: { current: container },
      fromPreview: true,
    }),
  )
}

function editorView(topLine: number) {
  const scrollDOM = document.createElement('div')
  stubTop(scrollDOM, 0)
  document.body.appendChild(scrollDOM)
  return {
    scrollDOM,
    posAtCoords: () => topLine,
    state: { doc: { lineAt: (pos: number) => ({ number: pos + 1 }) } },
  } as unknown as EditorView
}

describe('useActiveTocEntry', () => {
  test('marks the last heading scrolled past in the preview', () => {
    const container = previewPane([-300, -40, 500])
    const { result } = renderPreview(container)

    expect(result.current).toBe(1)
  })

  test('follows the preview as it scrolls', () => {
    const container = previewPane([-300, -40, 500])
    const { result } = renderPreview(container)

    const headings = container.querySelectorAll('h2')
    stubTop(headings[2], 50)
    scroll(container)

    expect(result.current).toBe(2)
  })

  test('a heading below the active zone is not active yet', () => {
    const { result } = renderPreview(previewPane([-300, 200, 900]))

    expect(result.current).toBe(0)
  })

  test('skips a preview heading the outline leaves out, such as one in a quote', () => {
    const container = previewPane([-300, -100, -40, 500], [0, 10, 20, 60])
    const { result } = renderPreview(container)

    expect(result.current).toBe(1)
  })

  test('reads the source line at the top of the editor pane', () => {
    const view = editorView(30)
    const { result } = renderHook(() =>
      useActiveTocEntry({
        entries,
        viewRef: { current: view },
        previewRef: { current: null },
        fromPreview: false,
      }),
    )

    expect(result.current).toBe(1)
  })

  test('a document without headings has nothing to track', () => {
    const { result } = renderHook(() =>
      useActiveTocEntry({
        entries: [],
        viewRef: { current: null },
        previewRef: { current: null },
        fromPreview: true,
      }),
    )

    expect(result.current).toBe(-1)
  })
})
