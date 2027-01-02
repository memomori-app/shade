import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { EditorState } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { freshDocument } from '@memomori-app/shade/code/lib/codemirror/sync-annotation'
import {
  REMOTE_CARET_MS,
  remoteCarets,
  remoteCaretsOf,
} from '@memomori-app/shade/code/lib/codemirror/remote-carets'
import { applyRemoteContent } from '@memomori-app/shade/code/lib/codemirror/remote-merge'

const views: EditorView[] = []

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
})

afterEach(() => {
  vi.useRealTimers()
  for (const view of views.splice(0)) view.destroy()
})

function editor(doc: string) {
  const view = new EditorView({
    state: EditorState.create({ doc, extensions: [remoteCarets] }),
    parent: document.body,
  })
  views.push(view)
  return view
}

function remote(view: EditorView, text: string, name?: string) {
  applyRemoteContent(view, view.state.doc.toString(), text, {
    name: name ?? null,
  })
}

const SLOW_FRAMES = { interval: 1, timeout: 10_000 }

const drawn = (view: EditorView) => {
  view.requestMeasure()
  return vi.waitUntil(
    () => view.dom.querySelector('.cm-remote-caret'),
    SLOW_FRAMES,
  )
}

describe('remote carets', () => {
  test('a remote edit draws a caret where it ends, and names its editor', async () => {
    const view = editor('hello')
    remote(view, 'hello world', 'Claude')

    const caret = await drawn(view)
    expect(caret?.textContent).toBe('Claude')
    expect(caret!.getBoundingClientRect().left).toBeCloseTo(
      view.coordsAtPos(11)!.left - 1,
      0,
    )
  })

  test('edits on the same or neighbouring lines share one caret', () => {
    const view = editor('one two\nthree\n\n\nfar')
    remote(view, 'One Two\nThree\n\n\nfar away')

    expect(remoteCaretsOf(view)?.positions).toEqual([9, 24])
  })

  test('the caret moves with text typed before it', () => {
    const view = editor('hello')
    remote(view, 'hello world')
    view.dispatch({ changes: { from: 0, insert: 'oh ' } })

    expect(remoteCaretsOf(view)?.positions).toEqual([14])
  })

  test('the carets leave after a moment, and a new edit restarts the wait', () => {
    const view = editor('a')
    remote(view, 'ab')
    vi.advanceTimersByTime(REMOTE_CARET_MS - 1)
    remote(view, 'abc')
    vi.advanceTimersByTime(REMOTE_CARET_MS - 1)
    expect(remoteCaretsOf(view)?.positions).toEqual([3])

    vi.advanceTimersByTime(1)
    expect(remoteCaretsOf(view)).toBeNull()
  })

  test('a new edit draws a new caret, so the fade starts over', async () => {
    const view = editor('a')
    remote(view, 'ab')
    const first = await drawn(view)
    remote(view, 'abc')
    await vi.waitUntil(() => !first!.isConnected, SLOW_FRAMES)

    expect(await drawn(view)).not.toBe(first)
  })

  test('the carets do not follow the editor into another file', () => {
    const view = editor('a')
    remote(view, 'ab')
    view.dispatch({ effects: freshDocument.of(null) })

    expect(remoteCaretsOf(view)).toBeNull()
  })

  test('typing shows no remote caret', () => {
    const view = editor('a')
    view.dispatch({ changes: { from: 1, insert: 'b' } })

    expect(remoteCaretsOf(view)).toBeNull()
  })
})
