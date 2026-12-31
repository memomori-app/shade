import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { EditorView } from '@codemirror/view'
import { layoutControls } from '@memomori-app/charon/layout-controls'
import {
  buildAnchors,
  interpolateScroll,
  scrollPreviewToLine,
} from '@memomori-app/shade/markdown/lib/scroll-sync'

function setRect(
  el: Element,
  { top, height }: { top: number; height: number },
) {
  Object.defineProperty(el, 'getBoundingClientRect', {
    configurable: true,
    value: () =>
      ({
        x: 0,
        y: top,
        width: 100,
        height,
        top,
        right: 100,
        bottom: top + height,
        left: 0,
        toJSON: () => ({}),
      }) as DOMRect,
  })
}

describe('interpolateScroll', () => {
  test('interpolates within a bracketed segment', () => {
    const top = interpolateScroll(
      [
        { editorTop: 0, previewTop: 0 },
        { editorTop: 100, previewTop: 300 },
      ],
      25,
      'editorTop',
    )
    expect(top).toBe(75)
  })

  test('returns exact top when anchors share the same editor position', () => {
    const top = interpolateScroll(
      [
        { editorTop: 100, previewTop: 200 },
        { editorTop: 100, previewTop: 250 },
      ],
      100,
      'editorTop',
    )
    expect(top).toBe(200)
  })

  test('picks correct segment from multiple anchors', () => {
    const top = interpolateScroll(
      [
        { editorTop: 0, previewTop: 0 },
        { editorTop: 100, previewTop: 50 },
        { editorTop: 200, previewTop: 400 },
      ],
      150,
      'editorTop',
    )
    expect(top).toBe(225)
  })

  test('returns last anchor previewTop when scrolled past all anchors', () => {
    const top = interpolateScroll(
      [
        { editorTop: 0, previewTop: 0 },
        { editorTop: 100, previewTop: 200 },
      ],
      200,
      'editorTop',
    )
    expect(top).toBe(400)
  })

  test('returns 0 for single-point anchors', () => {
    const top = interpolateScroll(
      [{ editorTop: 0, previewTop: 0 }],
      50,
      'editorTop',
    )
    expect(top).toBe(0)
  })

  test('maps a preview position back to the editor through the same anchors', () => {
    const top = interpolateScroll(
      [
        { editorTop: 0, previewTop: 0 },
        { editorTop: 100, previewTop: 50 },
        { editorTop: 200, previewTop: 400 },
      ],
      225,
      'previewTop',
    )
    expect(top).toBe(150)
  })
})

describe('the window as the preview scroller', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  test('anchors stay put however far the window has scrolled', () => {
    document.body.innerHTML =
      '<p style="height: 3000px"></p><p data-source-line-start="1">b</p><p style="height: 3000px"></p>'
    const view = new EditorView({ doc: 'a\nb', parent: document.body })
    const root = document.documentElement
    const before = buildAnchors(root, view)
    window.scrollTo({ top: 500, behavior: 'instant' })

    expect(window.scrollY).toBe(500)
    expect(buildAnchors(root, view)).toEqual(before)
    view.destroy()
  })
})

describe('layouts in the preview', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  test('columns side by side never send the preview back up', () => {
    document.body.innerHTML = `
      <div style="display: flex; align-items: start">
        <div>
          <p data-source-line-start="0" style="height: 40px; margin: 0">a</p>
          <p data-source-line-start="1" style="height: 40px; margin: 0">b</p>
        </div>
        <p data-source-line-start="2" style="margin: 0">c</p>
        <p data-source-line-start="3" hidden>d</p>
      </div>
      <p style="height: 3000px"></p>`
    const view = new EditorView({ doc: 'a\nb\nc\nd', parent: document.body })
    const tops = buildAnchors(document.documentElement, view).map(
      ({ previewTop }) => previewTop,
    )
    expect(tops).toEqual(tops.toSorted((a, b) => a - b))
    expect(tops).toHaveLength(5)
    view.destroy()
  })

  test('going to a line in a closed tab opens the tab', () => {
    document.body.innerHTML = `
      <div id="preview" style="height: 200px; overflow: auto">
        <div class="layout layout-tabs" data-container="tabs" data-source-line-start="0" data-source-line-end="9">
          <section class="layout-tab" data-container="tab" data-source-line-start="1" data-source-line-end="4">
            <p class="layout-title">A</p><p data-source-line-start="2">one</p>
          </section>
          <section class="layout-tab" data-container="tab" data-source-line-start="5" data-source-line-end="8">
            <p class="layout-title">B</p><p id="two" data-source-line-start="6">two</p>
          </section>
        </div>
      </div>`
    const preview = document.getElementById('preview')!
    const two = document.getElementById('two')!
    const controls = layoutControls(preview)
    expect(two.checkVisibility()).toBe(false)
    scrollPreviewToLine(preview, 6, true)
    expect(two.checkVisibility()).toBe(true)
    expect(two.classList.contains('sync-highlight')).toBe(true)
    controls.stop()
  })
})

describe('scrollPreviewToLine', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    document.body.innerHTML = ''
    vi.useRealTimers()
  })

  test('prefers the most specific matching source range', () => {
    const container = document.createElement('div')
    const broad = document.createElement('div')
    broad.dataset.sourceLineStart = '0'
    broad.dataset.sourceLineEnd = '10'
    const specific = document.createElement('div')
    specific.dataset.sourceLineStart = '5'
    specific.dataset.sourceLineEnd = '8'
    container.append(broad, specific)
    document.body.appendChild(container)

    Object.defineProperty(container, 'clientHeight', {
      configurable: true,
      value: 200,
    })
    setRect(container, { top: 0, height: 200 })
    setRect(broad, { top: 100, height: 20 })
    setRect(specific, { top: 220, height: 20 })

    const scrollTo = vi.fn()
    Object.defineProperty(container, 'scrollTo', {
      configurable: true,
      value: scrollTo,
    })

    scrollPreviewToLine(container, 6, false)

    expect(scrollTo).toHaveBeenCalledOnce()
    expect(scrollTo).toHaveBeenCalledWith({
      top: 130,
      behavior: 'smooth',
    })
    expect(specific.classList.contains('sync-highlight')).toBe(false)
  })

  test('adds and clears highlight class when requested', () => {
    const container = document.createElement('div')
    const block = document.createElement('div')
    block.dataset.sourceLineStart = '2'
    block.dataset.sourceLineEnd = '2'
    container.append(block)
    document.body.appendChild(container)

    Object.defineProperty(container, 'clientHeight', {
      configurable: true,
      value: 200,
    })
    setRect(container, { top: 0, height: 200 })
    setRect(block, { top: 120, height: 20 })
    Object.defineProperty(container, 'scrollTo', {
      configurable: true,
      value: vi.fn(),
    })

    scrollPreviewToLine(container, 2, true)
    expect(block.classList.contains('sync-highlight')).toBe(true)

    vi.advanceTimersByTime(800)
    expect(block.classList.contains('sync-highlight')).toBe(false)
  })

  test('does not scroll when no elements match', () => {
    const container = document.createElement('div')
    document.body.appendChild(container)

    const scrollTo = vi.fn()
    Object.defineProperty(container, 'scrollTo', {
      configurable: true,
      value: scrollTo,
    })

    scrollPreviewToLine(container, 5, false)

    expect(scrollTo).not.toHaveBeenCalled()
  })

  test('skips elements without sourceLineStart', () => {
    const container = document.createElement('div')
    const el = document.createElement('div')
    el.setAttribute('data-source-line-start', '')
    container.append(el)
    document.body.appendChild(container)

    const scrollTo = vi.fn()
    Object.defineProperty(container, 'scrollTo', {
      configurable: true,
      value: scrollTo,
    })

    scrollPreviewToLine(container, 1, false)

    expect(scrollTo).not.toHaveBeenCalled()
  })

  test('walks up to outermost ancestor with data-source-line-start', () => {
    const container = document.createElement('div')
    const outer = document.createElement('div')
    outer.dataset.sourceLineStart = '1'
    const inner = document.createElement('div')
    inner.dataset.sourceLineStart = '1'
    outer.appendChild(inner)
    container.appendChild(outer)
    document.body.appendChild(container)

    Object.defineProperty(container, 'clientHeight', {
      configurable: true,
      value: 200,
    })
    setRect(container, { top: 0, height: 200 })
    setRect(outer, { top: 50, height: 40 })
    setRect(inner, { top: 60, height: 20 })

    const scrollTo = vi.fn()
    Object.defineProperty(container, 'scrollTo', {
      configurable: true,
      value: scrollTo,
    })

    scrollPreviewToLine(container, 1, false)

    expect(scrollTo).toHaveBeenCalledOnce()
    const call = scrollTo.mock.calls[0][0]
    expect(call.top).toBe(50 - 200 / 2 + 40 / 2)
  })

  test('clears previous highlight before adding new one', () => {
    const container = document.createElement('div')
    const block1 = document.createElement('div')
    block1.dataset.sourceLineStart = '1'
    const block2 = document.createElement('div')
    block2.dataset.sourceLineStart = '2'
    container.append(block1, block2)
    document.body.appendChild(container)

    Object.defineProperty(container, 'clientHeight', {
      configurable: true,
      value: 200,
    })
    setRect(container, { top: 0, height: 200 })
    setRect(block1, { top: 50, height: 20 })
    setRect(block2, { top: 100, height: 20 })
    Object.defineProperty(container, 'scrollTo', {
      configurable: true,
      value: vi.fn(),
    })

    scrollPreviewToLine(container, 1, true)
    expect(block1.classList.contains('sync-highlight')).toBe(true)

    scrollPreviewToLine(container, 2, true)
    expect(block1.classList.contains('sync-highlight')).toBe(false)
    expect(block2.classList.contains('sync-highlight')).toBe(true)
  })
})

describe('buildAnchors', () => {
  test('returns start and end sentinels for empty container', () => {
    const container = document.createElement('div')
    document.body.appendChild(container)
    setRect(container, { top: 0, height: 500 })
    Object.defineProperty(container, 'scrollHeight', {
      configurable: true,
      value: 1000,
    })
    Object.defineProperty(container, 'clientHeight', {
      configurable: true,
      value: 500,
    })

    const view = {
      state: { doc: { lines: 10, lineAt: () => ({}) } },
      scrollDOM: { scrollHeight: 800, clientHeight: 400 },
    } as any

    const anchors = buildAnchors(container, view)
    expect(anchors).toHaveLength(2)
    expect(anchors[0]).toEqual({ editorTop: 0, previewTop: 0 })
    expect(anchors[1]).toEqual({ editorTop: 400, previewTop: 500 })
  })
})
