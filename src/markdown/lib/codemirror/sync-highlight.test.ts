import { afterEach, describe, expect, test } from 'vitest'
import { EditorState } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import {
  setSyncHighlight,
  syncHighlight,
} from '@memomori-app/shade/markdown/lib/codemirror/sync-highlight'

const views: EditorView[] = []

function mount(doc: string) {
  const parent = document.createElement('div')
  document.body.appendChild(parent)
  const view = new EditorView({
    parent,
    state: EditorState.create({ doc, extensions: syncHighlight }),
  })
  views.push(view)
  return view
}

function highlighted(view: EditorView) {
  return [...view.dom.querySelectorAll('.cm-sync-highlight')].map(
    (el) => el.textContent,
  )
}

afterEach(() => {
  for (const view of views.splice(0)) view.destroy()
})

describe('syncHighlight', () => {
  test('highlights every line from the first position to the last', () => {
    const view = mount('one\ntwo\nthree\nfour')
    view.dispatch({
      effects: setSyncHighlight.of({
        from: view.state.doc.line(2).from,
        to: view.state.doc.line(3).from,
      }),
    })

    expect(highlighted(view)).toEqual(['two', 'three'])
  })

  test('a new highlight replaces the old one', () => {
    const view = mount('one\ntwo\nthree')
    view.dispatch({ effects: setSyncHighlight.of({ from: 0, to: 0 }) })
    const three = view.state.doc.line(3).from
    view.dispatch({ effects: setSyncHighlight.of({ from: three, to: three }) })

    expect(highlighted(view)).toEqual(['three'])
  })

  test('clearing removes it', () => {
    const view = mount('one\ntwo')
    view.dispatch({ effects: setSyncHighlight.of({ from: 0, to: 4 }) })
    view.dispatch({ effects: setSyncHighlight.of(null) })

    expect(highlighted(view)).toEqual([])
  })

  test('the highlight stays on its lines while text above them changes', () => {
    const view = mount('one\ntwo')
    const two = view.state.doc.line(2).from
    view.dispatch({ effects: setSyncHighlight.of({ from: two, to: two }) })
    view.dispatch({ changes: { from: 0, insert: 'zero\n' } })

    expect(highlighted(view)).toEqual(['two'])
  })
})
