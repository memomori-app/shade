import { afterEach, describe, expect, test } from 'vitest'
import { EditorState } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { history, undo } from '@codemirror/commands'
import {
  applyRemoteContent,
  mergeText,
} from '@memomori-app/shade/markdown/lib/codemirror/remote-merge'

const views: EditorView[] = []

afterEach(() => {
  for (const view of views.splice(0)) view.destroy()
})

function editor(doc: string, cursor: number) {
  const view = new EditorView({
    state: EditorState.create({
      doc,
      selection: { anchor: cursor },
      extensions: [history()],
    }),
    parent: document.body,
  })
  views.push(view)
  return view
}

describe('mergeText', () => {
  test('keeps edits made to different lines on both sides', () => {
    expect(
      mergeText('one\ntwo\nthree', 'ONE\ntwo\nthree', 'one\ntwo\nTHREE'),
    ).toBe('ONE\ntwo\nTHREE')
  })

  test('keeps both texts when both sides insert at the same spot', () => {
    expect(mergeText('ab', 'aXb', 'aYb')).toBe('aXYb')
  })

  test('a remote edit inside text deleted locally stays deleted', () => {
    expect(mergeText('keep drop keep', 'keep  keep', 'keep dRop keep')).toBe(
      'keep R keep',
    )
  })

  test('a remote edit that only swaps line breaks for CRLF changes nothing', () => {
    expect(mergeText('a\nb', 'a\nb!', 'a\r\nb')).toBe('a\nb!')
  })

  test('the same edit made on both sides is not doubled', () => {
    expect(mergeText('base', 'base!', 'base!')).toBe('base!')
  })

  test('an unchanged remote leaves local edits alone', () => {
    expect(mergeText('base', 'base and mine', 'base')).toBe('base and mine')
  })

  test('with no local edits the result is the remote text', () => {
    expect(mergeText('base', 'base', 'their base')).toBe('their base')
  })
})

describe('applyRemoteContent', () => {
  test('the cursor stays with the text it was in when remote text lands before it', () => {
    const view = editor('hello world', 11)

    applyRemoteContent(view, 'hello world', 'why hello world')

    expect(view.state.doc.toString()).toBe('why hello world')
    expect(view.state.selection.main.head).toBe(15)
  })

  test('undo takes back only the local edit, not the remote one', () => {
    const view = editor('base', 4)
    view.dispatch({ changes: { from: 4, insert: ' mine' } })

    applyRemoteContent(view, 'base', 'theirs base')
    undo(view)

    expect(view.state.doc.toString()).toBe('theirs base')
  })

  test('returns the merged text on screen', () => {
    const view = editor('a\nb', 0)
    view.dispatch({ changes: { from: 0, insert: 'x' } })

    expect(applyRemoteContent(view, 'a\nb', 'a\nbc')).toBe('xa\nbc')
  })
})
