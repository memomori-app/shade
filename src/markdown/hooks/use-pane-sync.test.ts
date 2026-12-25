import { afterEach, describe, expect, test, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { foldEffect } from '@codemirror/language'
import { usePaneSync } from '@memomori-app/shade/markdown/hooks/use-pane-sync'
import {
  buildAnchors,
  interpolateScroll,
  scrollPreviewToLine,
} from '@memomori-app/shade/markdown/lib/scroll-sync'

vi.mock('@memomori-app/shade/markdown/lib/codemirror/base-extensions', () => ({
  liveUpdateCompartment: { reconfigure: (ext: unknown) => ({ ext }) },
}))

vi.mock('@memomori-app/shade/markdown/lib/codemirror/sync-highlight', () => ({
  syncHighlight: 'syncHighlight',
  setSyncHighlight: { of: (range: unknown) => ({ highlight: range }) },
}))

vi.mock('@memomori-app/shade/markdown/lib/scroll-sync', () => ({
  scrolls: (event: Event, container: unknown) => event.target === container,
  scrollPreviewToLine: vi.fn(),
  buildAnchors: vi.fn(() => [{ source: 0, preview: 0 }]),
  interpolateScroll: vi.fn(() => 321),
}))

// The hook hands its update listener to CodeMirror; capturing it drives doc changes without a real editor.
let updateListener: ((update: unknown) => void) | null = null

vi.mock('@codemirror/view', () => ({
  EditorView: {
    scrollIntoView: (pos: number, options: object) => ({
      scrollIntoView: pos,
      ...options,
    }),
    updateListener: {
      of: (fn: (update: unknown) => void) => {
        updateListener = fn
        return { listener: fn }
      },
    },
  },
}))

function makeViewRef(overrides = {}) {
  const dom = document.createElement('div')
  const scrollDOM = document.createElement('div')
  dom.append(scrollDOM)
  document.body.append(dom)
  Object.defineProperty(scrollDOM, 'scrollTop', { value: 0, writable: true })
  return {
    current: {
      state: {
        doc: {
          toString: () => '# hello',
          lineAt: () => ({ number: 1 }),
          line: (n: number) => ({ from: (n - 1) * 10 }),
          lines: 20,
        },
        selection: { main: { head: 0 } },
      },
      dom,
      scrollDOM,
      dispatch: vi.fn(),
      ...overrides,
    },
  } as any
}

type SyncProps = {
  fileKey: string
  syncScroll: boolean
  syncCursor: boolean
  highlightNodeOnScrollSync: boolean
}

function makeScrollablePreviewRef() {
  const el = document.createElement('div')
  Object.defineProperty(el, 'scrollTop', { value: 0, writable: true })
  document.body.append(el)
  return { current: el } as any
}

function setupSync(
  overrides: Partial<SyncProps> = {},
  previewRef = makeScrollablePreviewRef(),
) {
  updateListener = null
  const viewRef = makeViewRef()
  const anchorsRef = { current: null } as { current: unknown }
  const onEdit = vi.fn()

  const rendered = renderHook(
    (props: SyncProps) =>
      usePaneSync({
        active: true,
        viewRef,
        previewRef,
        viewMounted: true,
        onEdit,
        anchorsRef: anchorsRef as never,
        ...props,
      }),
    {
      initialProps: {
        fileKey: 'doc-1',
        syncScroll: true,
        syncCursor: true,
        highlightNodeOnScrollSync: false,
        ...overrides,
      },
    },
  )
  return { ...rendered, viewRef, previewRef, anchorsRef, onEdit }
}

function docChange() {
  updateListener!({ docChanged: true })
}

function selectionChange(line: number, annotated = false) {
  updateListener!({
    docChanged: false,
    selectionSet: true,
    transactions: [{ effects: [], annotation: () => annotated }],
    state: {
      doc: { lineAt: () => ({ number: line + 1 }) },
      selection: { main: { head: 0 } },
    },
  })
}

function scrollEditor(viewRef: any, top: number) {
  viewRef.current.scrollDOM.scrollTop = top
  viewRef.current.scrollDOM.dispatchEvent(new Event('scroll'))
}

function wheelPreview(previewRef: any, top: number) {
  previewRef.current.dispatchEvent(new Event('wheel'))
  previewRef.current.scrollTop = top
  previewRef.current.dispatchEvent(new Event('scroll'))
}

describe('usePaneSync lifecycle', () => {
  afterEach(() => {
    vi.mocked(interpolateScroll).mockClear()
  })

  test('an edit is reported and leaves the preview alone', async () => {
    const { onEdit } = setupSync()

    act(() => docChange())

    expect(onEdit).toHaveBeenCalledTimes(1)
    expect(scrollPreviewToLine).not.toHaveBeenCalled()
  })

  test('unmounting removes the editor extension and stops the scroll sync', async () => {
    const raf = stubRaf()
    const { viewRef, unmount } = setupSync()
    await act(async () => {})
    viewRef.current.dispatch.mockClear()

    unmount()
    scrollEditor(viewRef, 240)

    expect(viewRef.current.dispatch).toHaveBeenCalledWith({
      effects: expect.anything(),
    })
    expect(interpolateScroll).not.toHaveBeenCalled()
    raf.mockRestore()
  })
})

describe('usePaneSync cursor sync', () => {
  afterEach(() => {
    vi.mocked(scrollPreviewToLine).mockClear()
  })

  test('moving the cursor scrolls the preview to the same source line', async () => {
    const { previewRef } = setupSync()
    await act(async () => {})

    act(() => selectionChange(12))

    expect(scrollPreviewToLine).toHaveBeenCalledWith(
      previewRef.current,
      12,
      false,
    )
  })

  test('passes the highlight preference through', async () => {
    setupSync({ highlightNodeOnScrollSync: true })
    await act(async () => {})

    act(() => selectionChange(3))

    expect(vi.mocked(scrollPreviewToLine).mock.calls[0][2]).toBe(true)
  })

  test('moving within a line does not re-scroll', async () => {
    setupSync()
    await act(async () => {})

    act(() => selectionChange(5))
    act(() => selectionChange(5))
    act(() => selectionChange(6))

    expect(scrollPreviewToLine).toHaveBeenCalledTimes(2)
  })

  test('a cursor the app moved itself leaves the preview where it is', async () => {
    setupSync()
    await act(async () => {})

    act(() => selectionChange(12, true))

    expect(scrollPreviewToLine).not.toHaveBeenCalled()
  })

  test('does nothing when cursor sync is off', async () => {
    const { rerender } = setupSync({ syncCursor: false })
    await act(async () => {})

    act(() => selectionChange(4))
    expect(scrollPreviewToLine).not.toHaveBeenCalled()

    rerender({
      fileKey: 'doc-1',
      syncScroll: true,
      syncCursor: true,
      highlightNodeOnScrollSync: false,
    })
    act(() => selectionChange(4))
    expect(scrollPreviewToLine).toHaveBeenCalledTimes(1)
  })
})

// jsdom paints nothing, so the scroll sync's frame callback is run inline.
function stubRaf() {
  return vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
    cb(0)
    return 0
  })
}

describe('usePaneSync scroll sync', () => {
  afterEach(() => {
    vi.mocked(buildAnchors).mockClear()
    vi.mocked(interpolateScroll).mockClear()
  })

  test('scrolling the editor drives the preview through the anchor map', async () => {
    const raf = stubRaf()
    const { viewRef, previewRef, anchorsRef } = setupSync()
    await act(async () => {})

    act(() => scrollEditor(viewRef, 240))

    expect(interpolateScroll).toHaveBeenCalledWith(
      anchorsRef.current,
      240,
      'editorTop',
    )
    expect(previewRef.current.scrollTop).toBe(321)
    raf.mockRestore()
  })

  test('the anchor map is built once and reused', async () => {
    const raf = stubRaf()
    const { viewRef } = setupSync()
    await act(async () => {})

    act(() => scrollEditor(viewRef, 100))
    act(() => scrollEditor(viewRef, 200))

    expect(buildAnchors).toHaveBeenCalledTimes(1)
    raf.mockRestore()
  })

  test('a cursor-driven scroll does not bounce back through the scroll sync', async () => {
    vi.useFakeTimers()
    const raf = stubRaf()
    const { viewRef } = setupSync()
    await act(async () => {})

    act(() => selectionChange(9))
    act(() => scrollEditor(viewRef, 300))
    expect(interpolateScroll).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(150)
    })
    act(() => scrollEditor(viewRef, 400))
    expect(interpolateScroll).toHaveBeenCalledTimes(1)

    raf.mockRestore()
    vi.useRealTimers()
  })
})

describe('usePaneSync preview-driven scroll sync', () => {
  afterEach(() => {
    vi.mocked(buildAnchors).mockClear()
    vi.mocked(interpolateScroll).mockClear()
  })

  test('scrolling the preview drives the editor through the anchor map', async () => {
    const raf = stubRaf()
    const { viewRef, previewRef, anchorsRef } = setupSync()
    await act(async () => {})

    act(() => wheelPreview(previewRef, 500))

    expect(interpolateScroll).toHaveBeenCalledWith(
      anchorsRef.current,
      500,
      'previewTop',
    )
    expect(viewRef.current.scrollDOM.scrollTop).toBe(321)
    raf.mockRestore()
  })

  // Each pane scrolls the other, so each sync fires the other pane's scroll
  // event. Only the pane the user last touched may drive.
  test('the preview following the editor does not drive the editor back', async () => {
    const raf = stubRaf()
    const { viewRef, previewRef } = setupSync()
    await act(async () => {})

    act(() => scrollEditor(viewRef, 240))
    act(() => previewRef.current.dispatchEvent(new Event('scroll')))

    expect(interpolateScroll).toHaveBeenCalledTimes(1)
    raf.mockRestore()
  })

  test('the editor following the preview does not drive the preview back', async () => {
    const raf = stubRaf()
    const { viewRef, previewRef } = setupSync()
    await act(async () => {})

    act(() => wheelPreview(previewRef, 500))
    act(() => viewRef.current.scrollDOM.dispatchEvent(new Event('scroll')))

    expect(interpolateScroll).toHaveBeenCalledTimes(1)
    raf.mockRestore()
  })

  test('touching the editor hands the drive back to it', async () => {
    const raf = stubRaf()
    const { viewRef, previewRef } = setupSync()
    await act(async () => {})

    act(() => wheelPreview(previewRef, 500))
    act(() => viewRef.current.scrollDOM.dispatchEvent(new Event('wheel')))
    act(() => scrollEditor(viewRef, 100))

    expect(vi.mocked(interpolateScroll).mock.calls.at(-1)![2]).toBe('editorTop')
    raf.mockRestore()
  })

  test('with scroll sync off, neither pane drives the other', async () => {
    const raf = stubRaf()
    const { viewRef, previewRef } = setupSync({ syncScroll: false })
    await act(async () => {})

    act(() => scrollEditor(viewRef, 240))
    act(() => wheelPreview(previewRef, 500))

    expect(interpolateScroll).not.toHaveBeenCalled()
    raf.mockRestore()
  })
})

describe('usePaneSync preview click', () => {
  function clickBlock(previewRef: any, start: number, end: number) {
    previewRef.current.innerHTML = `<ul data-source-line-start="${start - 1}" data-source-line-end="${end + 1}"><li data-source-line-start="${start}" data-source-line-end="${end}"><em>x</em></li></ul>`
    previewRef.current.querySelector('em').click()
  }

  function effectsOf(viewRef: any) {
    return viewRef.current.dispatch.mock.calls.at(-1)[0].effects
  }

  test('brings the innermost block source lines into view in the editor', async () => {
    const { viewRef, previewRef } = setupSync()
    await act(async () => {})

    act(() => clickBlock(previewRef, 4, 6))

    expect(effectsOf(viewRef)).toEqual([{ scrollIntoView: 40, y: 'nearest' }])
  })

  test('with highlight on, flashes those lines in the editor', async () => {
    vi.useFakeTimers()
    const { viewRef, previewRef } = setupSync({
      highlightNodeOnScrollSync: true,
    })
    await act(async () => {})

    act(() => clickBlock(previewRef, 4, 6))
    expect(effectsOf(viewRef)).toContainEqual({
      highlight: { from: 40, to: 60 },
    })

    act(() => {
      vi.advanceTimersByTime(800)
    })
    expect(effectsOf(viewRef)).toEqual({ highlight: null })
    vi.useRealTimers()
  })

  test('does nothing when cursor sync is off', async () => {
    const { viewRef, previewRef } = setupSync({ syncCursor: false })
    await act(async () => {})
    const dispatches = viewRef.current.dispatch.mock.calls.length

    act(() => clickBlock(previewRef, 4, 6))

    expect(viewRef.current.dispatch).toHaveBeenCalledTimes(dispatches)
  })
})

describe('usePaneSync anchors', () => {
  test('an image finishing drops the recorded anchors', async () => {
    const { previewRef, anchorsRef } = setupSync()
    await act(async () => {})
    anchorsRef.current = [{ editorTop: 0, previewTop: 0 }]

    const image = document.createElement('img')
    previewRef.current.append(image)
    act(() => {
      image.dispatchEvent(new Event('load'))
    })

    expect(anchorsRef.current).toBeNull()
  })

  test('a preview that mounts after the editor still drops the anchors when an image finishes', async () => {
    const mounted = makeScrollablePreviewRef().current
    const { previewRef, anchorsRef } = setupSync({}, { current: null })
    previewRef.current = mounted
    anchorsRef.current = [{ editorTop: 0, previewTop: 0 }]

    const image = document.createElement('img')
    mounted.append(image)
    act(() => {
      image.dispatchEvent(new Event('load'))
    })

    expect(anchorsRef.current).toBeNull()
  })

  test('folding or a changed editor setup drops the recorded anchors, but measuring lines does not', () => {
    const { anchorsRef } = setupSync()
    const update = (transactions: object[]) =>
      updateListener!({ geometryChanged: true, transactions })
    const anchors = [{ editorTop: 0, previewTop: 0 }]

    anchorsRef.current = anchors
    update([])
    expect(anchorsRef.current).toBe(anchors)

    update([{ effects: [foldEffect.of({ from: 0, to: 5 })] }])
    expect(anchorsRef.current).toBeNull()

    anchorsRef.current = anchors
    update([{ effects: [], reconfigured: true }])
    expect(anchorsRef.current).toBeNull()
  })

  test('resizing the editor drops the recorded anchors', async () => {
    const { anchorsRef, viewRef } = setupSync()
    await new Promise((resolve) => setTimeout(resolve, 50))
    anchorsRef.current = [{ editorTop: 0, previewTop: 0 }]

    viewRef.current.scrollDOM.style.height = '321px'

    await vi.waitFor(() => expect(anchorsRef.current).toBeNull(), {
      interval: 1,
    })
  })

  test('resizing the preview drops the recorded anchors', async () => {
    const { previewRef, anchorsRef } = setupSync()
    document.body.append(previewRef.current)
    previewRef.current.style.height = '100px'
    await act(async () => {})
    await vi.waitFor(() => expect(anchorsRef.current).toBeNull())
    anchorsRef.current = [{ editorTop: 0, previewTop: 0 }]

    previewRef.current.style.height = '400px'

    await vi.waitFor(() => expect(anchorsRef.current).toBeNull())
    previewRef.current.remove()
  })
})
