import { render, waitFor } from '@testing-library/react'
import type { Extension } from '@codemirror/state'
import { EditorSelection } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { undo } from '@codemirror/commands'
import { history } from '@codemirror/commands'
import { act } from 'react'
import { beforeEach, describe, expect, onTestFinished, test, vi } from 'vitest'
import CodeEditor from '@memomori-app/shade/markdown/components/atoms/code-editor'
import { historyCompartment } from '@memomori-app/shade/markdown/lib/codemirror/base-extensions'
import {
  codeThemeCompartment,
  codeThemeExtension,
} from '@memomori-app/shade/markdown/lib/codemirror/code-theme'
import {
  createThemes,
  darkTheme,
  lightTheme,
} from '@memomori-app/shade/core/lib/theme'

const { setThemePreference } = createThemes({
  themes: [lightTheme, darkTheme],
  storageKey: 'code-editor-test-theme',
})

beforeEach(() => setThemePreference('light'))

const extensions: Extension[] = []
const extensionsWithHistory: Extension[] = [historyCompartment.of(history())]
const scrollableDoc = Array.from({ length: 80 }, () =>
  'stable content '.repeat(20),
).join('\n')
const scrollableExtensions: Extension[] = [
  ...extensionsWithHistory,
  EditorView.theme({
    '&': { height: '120px', width: '300px' },
    '.cm-scroller': { overflow: 'auto' },
  }),
]

test('mounting with the selected code theme does not reconfigure the editor', () => {
  const viewRef = { current: null as EditorView | null }
  const onMount = vi.fn(() => vi.spyOn(viewRef.current!, 'dispatch'))
  const { unmount } = render(
    <CodeEditor
      doc="content"
      extensions={[codeThemeCompartment.of(codeThemeExtension('light'))]}
      viewRef={viewRef}
      onMount={onMount}
    />,
  )
  expect(onMount.mock.results[0]!.value).not.toHaveBeenCalled()
  unmount()
})

test('fills in content that arrives after mounting with none loaded', async () => {
  const viewRef = { current: null as EditorView | null }
  const { rerender, unmount } = render(
    <CodeEditor
      doc={undefined}
      fileId="doc-1"
      extensions={extensions}
      viewRef={viewRef}
    />,
  )

  await waitFor(() => expect(viewRef.current).toBeTruthy(), { interval: 1 })

  rerender(
    <CodeEditor
      doc="hello world"
      fileId="doc-1"
      extensions={extensions}
      viewRef={viewRef}
    />,
  )

  expect(viewRef.current!.state.doc.toString()).toBe('hello world')
  unmount()
})

test('populates empty editor exactly once when server content arrives', async () => {
  const viewRef = { current: null as EditorView | null }
  const { rerender, unmount } = render(
    <CodeEditor
      doc=""
      fileId="doc-1"
      extensions={extensions}
      viewRef={viewRef}
    />,
  )

  await waitFor(() => expect(viewRef.current).toBeTruthy(), { interval: 1 })

  rerender(
    <CodeEditor
      doc="first load"
      fileId="doc-1"
      extensions={extensions}
      viewRef={viewRef}
    />,
  )
  expect(viewRef.current!.state.doc.toString()).toBe('first load')

  act(() => {
    viewRef.current!.dispatch({
      changes: { from: 10, insert: ' edited' },
    })
  })

  rerender(
    <CodeEditor
      doc="first load"
      fileId="doc-1"
      extensions={extensions}
      viewRef={viewRef}
    />,
  )
  expect(viewRef.current!.state.doc.toString()).toBe('first load edited')

  unmount()
})

test('does not rubberband on stale refetch while user is typing', async () => {
  const viewRef = { current: null as EditorView | null }
  const { rerender, unmount } = render(
    <CodeEditor
      doc="hello"
      fileId="doc-1"
      extensions={extensions}
      viewRef={viewRef}
    />,
  )

  await waitFor(() => expect(viewRef.current).toBeTruthy(), { interval: 1 })

  act(() => {
    viewRef.current!.dispatch({
      changes: { from: 5, insert: ' world' },
    })
  })
  expect(viewRef.current!.state.doc.toString()).toBe('hello world')

  rerender(
    <CodeEditor
      doc="hello"
      fileId="doc-1"
      extensions={extensions}
      viewRef={viewRef}
    />,
  )

  expect(viewRef.current!.state.doc.toString()).toBe('hello world')
  unmount()
})

test('does not clear user text when refetch arrives with empty string', async () => {
  const viewRef = { current: null as EditorView | null }
  const { rerender, unmount } = render(
    <CodeEditor
      doc="notes"
      fileId="doc-1"
      extensions={extensions}
      viewRef={viewRef}
    />,
  )

  await waitFor(() => expect(viewRef.current).toBeTruthy(), { interval: 1 })

  act(() => {
    viewRef.current!.dispatch({
      changes: { from: 5, insert: ' here' },
    })
  })
  expect(viewRef.current!.state.doc.toString()).toBe('notes here')

  rerender(
    <CodeEditor
      doc=""
      fileId="doc-1"
      extensions={extensions}
      viewRef={viewRef}
    />,
  )

  expect(viewRef.current!.state.doc.toString()).toBe('notes here')
  unmount()
})

test('does not reset selection or scroll when refetch returns identical content', async () => {
  const viewRef = { current: null as EditorView | null }
  const { rerender, unmount } = render(
    <CodeEditor
      doc={scrollableDoc}
      fileId="doc-1"
      extensions={scrollableExtensions}
      viewRef={viewRef}
    />,
  )

  await waitFor(() => expect(viewRef.current).toBeTruthy(), { interval: 1 })

  act(() => {
    viewRef.current!.dispatch({
      selection: EditorSelection.single(7),
    })
  })

  act(() => {
    viewRef.current!.dispatch({
      changes: { from: scrollableDoc.length, insert: '!' },
    })
  })
  expect(viewRef.current!.state.doc.toString()).toBe(`${scrollableDoc}!`)

  act(() => {
    viewRef.current!.scrollDOM.scrollTop = 100
  })
  expect(viewRef.current!.scrollDOM.scrollTop).toBe(100)

  rerender(
    <CodeEditor
      doc={`${scrollableDoc}!`}
      fileId="doc-1"
      extensions={scrollableExtensions}
      viewRef={viewRef}
    />,
  )

  expect(viewRef.current!.state.selection.main.anchor).toBe(7)
  expect(viewRef.current!.scrollDOM.scrollTop).toBe(100)

  act(() => {
    undo(viewRef.current!)
  })
  expect(viewRef.current!.state.doc.toString()).toBe(scrollableDoc)

  unmount()
})

test('keeps typed content when blank doc gets a fileId assigned', async () => {
  const viewRef = { current: null as EditorView | null }
  const { rerender, unmount } = render(
    <CodeEditor doc="" fileId="" extensions={extensions} viewRef={viewRef} />,
  )

  await waitFor(() => expect(viewRef.current).toBeTruthy(), { interval: 1 })

  act(() => {
    viewRef.current!.dispatch({
      changes: { from: 0, insert: 'my new note' },
    })
  })
  expect(viewRef.current!.state.doc.toString()).toBe('my new note')

  rerender(
    <CodeEditor
      doc="my new note"
      fileId="doc-new"
      extensions={extensions}
      viewRef={viewRef}
    />,
  )

  expect(viewRef.current!.state.doc.toString()).toBe('my new note')

  unmount()
})

test('shows note B content when it arrives after switch', async () => {
  const viewRef = { current: null as EditorView | null }
  const { rerender, unmount } = render(
    <CodeEditor
      doc="A"
      fileId="doc-a"
      extensions={extensions}
      viewRef={viewRef}
    />,
  )

  await waitFor(() => expect(viewRef.current).toBeTruthy(), { interval: 1 })

  rerender(
    <CodeEditor
      doc=""
      fileId="doc-b"
      extensions={extensions}
      viewRef={viewRef}
    />,
  )
  expect(viewRef.current!.state.doc.toString()).toBe('')

  rerender(
    <CodeEditor
      doc="B content"
      fileId="doc-b"
      extensions={extensions}
      viewRef={viewRef}
    />,
  )
  expect(viewRef.current!.state.doc.toString()).toBe('B content')

  unmount()
})

test('resets selection to beginning on file switch', async () => {
  const viewRef = { current: null as EditorView | null }
  const { rerender, unmount } = render(
    <CodeEditor
      doc="cursor test"
      fileId="doc-1"
      extensions={extensions}
      viewRef={viewRef}
    />,
  )

  await waitFor(() => expect(viewRef.current).toBeTruthy(), { interval: 1 })

  act(() => {
    viewRef.current!.dispatch({
      selection: EditorSelection.range(3, 8),
    })
  })
  expect(viewRef.current!.state.selection.main.anchor).toBe(3)
  expect(viewRef.current!.state.selection.main.head).toBe(8)

  rerender(
    <CodeEditor
      doc="new file"
      fileId="doc-2"
      extensions={extensions}
      viewRef={viewRef}
    />,
  )

  expect(viewRef.current!.state.selection.main.anchor).toBe(0)
  unmount()
})

test('resets scroll position on file switch', async () => {
  const viewRef = { current: null as EditorView | null }
  const { rerender, unmount } = render(
    <CodeEditor
      doc={scrollableDoc}
      fileId="doc-1"
      extensions={scrollableExtensions}
      viewRef={viewRef}
    />,
  )

  await waitFor(() => expect(viewRef.current).toBeTruthy(), { interval: 1 })

  act(() => {
    viewRef.current!.scrollDOM.scrollTop = 500
    viewRef.current!.scrollDOM.scrollLeft = 30
  })

  expect(viewRef.current!.scrollDOM.scrollTop).toBe(500)
  expect(viewRef.current!.scrollDOM.scrollLeft).toBe(30)

  rerender(
    <CodeEditor
      doc="next file"
      fileId="doc-2"
      extensions={scrollableExtensions}
      viewRef={viewRef}
    />,
  )

  expect(viewRef.current!.scrollDOM.scrollTop).toBe(0)
  expect(viewRef.current!.scrollDOM.scrollLeft).toBe(0)
  unmount()
})

test('undo in note B does not bring back text deleted from note A', () => {
  const viewRef = { current: null as EditorView | null }
  const { rerender } = render(
    <CodeEditor
      doc="alpha secret text"
      fileId="doc-1"
      extensions={extensionsWithHistory}
      viewRef={viewRef}
    />,
  )
  const view = viewRef.current!
  act(() => view.dispatch({ changes: { from: 6, to: 13 } }))
  expect(view.state.doc.toString()).toBe('alpha text')

  rerender(
    <CodeEditor
      doc="bravo"
      fileId="doc-2"
      extensions={extensionsWithHistory}
      viewRef={viewRef}
    />,
  )
  act(() => {
    undo(view)
  })
  expect(view.state.doc.toString()).toBe('bravo')

  act(() => view.dispatch({ changes: { from: 5, insert: ' new' } }))
  act(() => {
    undo(view)
  })
  expect(view.state.doc.toString()).toBe('bravo')
})

test('undo in note B does not restore note A edits', async () => {
  const viewRef = { current: null as EditorView | null }
  const { rerender, unmount } = render(
    <CodeEditor
      doc="alpha"
      fileId="doc-1"
      extensions={extensionsWithHistory}
      viewRef={viewRef}
    />,
  )

  await waitFor(() => expect(viewRef.current).toBeTruthy(), { interval: 1 })

  act(() => {
    viewRef.current!.dispatch({
      changes: { from: 5, insert: ' edited' },
    })
  })
  expect(viewRef.current!.state.doc.toString()).toBe('alpha edited')

  rerender(
    <CodeEditor
      doc="bravo"
      fileId="doc-2"
      extensions={extensionsWithHistory}
      viewRef={viewRef}
    />,
  )

  await waitFor(
    () => expect(viewRef.current?.state.doc.toString()).toBe('bravo'),
    { interval: 1 },
  )

  act(() => {
    viewRef.current!.dispatch({
      changes: { from: 5, insert: ' new' },
    })
  })

  act(() => {
    undo(viewRef.current!)
  })
  expect(viewRef.current!.state.doc.toString()).toBe('bravo')

  act(() => {
    undo(viewRef.current!)
  })
  expect(viewRef.current!.state.doc.toString()).toBe('bravo')

  unmount()
})

test('resets selection, scroll, and history when switching between empty files', async () => {
  const viewRef = { current: null as EditorView | null }
  const { rerender, unmount } = render(
    <CodeEditor
      doc=""
      fileId="doc-1"
      extensions={scrollableExtensions}
      viewRef={viewRef}
    />,
  )

  await waitFor(() => expect(viewRef.current).toBeTruthy(), { interval: 1 })

  act(() => {
    viewRef.current!.dispatch({
      changes: { from: 0, insert: scrollableDoc },
    })
    viewRef.current!.dispatch({
      selection: EditorSelection.single(3),
    })
    viewRef.current!.scrollDOM.scrollTop = 42
  })

  expect(viewRef.current!.scrollDOM.scrollTop).toBe(42)

  rerender(
    <CodeEditor
      doc=""
      fileId="doc-2"
      extensions={scrollableExtensions}
      viewRef={viewRef}
    />,
  )

  expect(viewRef.current!.state.doc.toString()).toBe('')
  expect(viewRef.current!.state.selection.main.anchor).toBe(0)
  expect(viewRef.current!.scrollDOM.scrollTop).toBe(0)

  act(() => {
    undo(viewRef.current!)
  })
  expect(viewRef.current!.state.doc.toString()).toBe('')

  unmount()
})

test('populates viewRef and fires onMount on first mount', async () => {
  const viewRef = { current: null as EditorView | null }
  const onMount = vi.fn()

  const { unmount } = render(
    <CodeEditor
      doc="content"
      fileId="doc-1"
      extensions={extensions}
      viewRef={viewRef}
      onMount={onMount}
    />,
  )

  await waitFor(() => expect(viewRef.current).toBeTruthy(), { interval: 1 })

  expect(viewRef.current).toBeInstanceOf(EditorView)
  expect(viewRef.current!.state.doc.toString()).toBe('content')
  expect(onMount).toHaveBeenCalledTimes(1)

  unmount()
})

test('cleans up view and clears viewRef on unmount', async () => {
  const viewRef = { current: null as EditorView | null }

  const { unmount } = render(
    <CodeEditor
      doc="content"
      fileId="doc-1"
      extensions={extensions}
      viewRef={viewRef}
    />,
  )

  await waitFor(() => expect(viewRef.current).toBeTruthy(), { interval: 1 })
  const view = viewRef.current!

  unmount()

  expect(viewRef.current).toBeNull()
  expect(view.dom.parentNode).toBeNull()
})

describe('additional edge cases', () => {
  test('applies follow-up external updates while the user is idle', async () => {
    const viewRef = { current: null as EditorView | null }
    const { rerender, unmount } = render(
      <CodeEditor
        doc=""
        fileId="doc-1"
        extensions={extensions}
        viewRef={viewRef}
      />,
    )

    await waitFor(() => expect(viewRef.current).toBeTruthy(), { interval: 1 })

    rerender(
      <CodeEditor
        doc="hydrated"
        fileId="doc-1"
        extensions={extensions}
        viewRef={viewRef}
      />,
    )
    expect(viewRef.current!.state.doc.toString()).toBe('hydrated')

    rerender(
      <CodeEditor
        doc="different content"
        fileId="doc-1"
        extensions={extensions}
        viewRef={viewRef}
      />,
    )
    expect(viewRef.current!.state.doc.toString()).toBe('different content')

    unmount()
  })

  test('treats fileId change and doc change as separate events', async () => {
    const viewRef = { current: null as EditorView | null }
    const { rerender, unmount } = render(
      <CodeEditor
        doc="content A"
        fileId="doc-a"
        extensions={extensions}
        viewRef={viewRef}
      />,
    )

    await waitFor(() => expect(viewRef.current).toBeTruthy(), { interval: 1 })

    rerender(
      <CodeEditor
        doc="content A updated"
        fileId="doc-a"
        extensions={extensions}
        viewRef={viewRef}
      />,
    )
    expect(viewRef.current!.state.doc.toString()).toBe('content A updated')

    rerender(
      <CodeEditor
        doc="content A updated"
        fileId="doc-b"
        extensions={extensions}
        viewRef={viewRef}
      />,
    )
    expect(viewRef.current!.state.doc.toString()).toBe('content A updated')
    expect(viewRef.current!.state.selection.main.anchor).toBe(0)

    unmount()
  })

  test('async content arrival is not undoable', async () => {
    const viewRef = { current: null as EditorView | null }
    const { rerender, unmount } = render(
      <CodeEditor
        doc=""
        fileId="doc-1"
        extensions={extensionsWithHistory}
        viewRef={viewRef}
      />,
    )

    await waitFor(() => expect(viewRef.current).toBeTruthy(), { interval: 1 })

    rerender(
      <CodeEditor
        doc="loaded content"
        fileId="doc-1"
        extensions={extensionsWithHistory}
        viewRef={viewRef}
      />,
    )
    expect(viewRef.current!.state.doc.toString()).toBe('loaded content')

    act(() => {
      undo(viewRef.current!)
    })
    expect(viewRef.current!.state.doc.toString()).toBe('loaded content')

    unmount()
  })
})

test('keeps the text when the same file arrives without content', async () => {
  const viewRef = { current: null as EditorView | null }
  const { rerender, unmount } = render(
    <CodeEditor
      doc="hello world"
      fileId="doc-1"
      extensions={extensions}
      viewRef={viewRef}
    />,
  )

  await waitFor(() => expect(viewRef.current).toBeTruthy(), { interval: 1 })

  rerender(
    <CodeEditor fileId="doc-1" extensions={extensions} viewRef={viewRef} />,
  )
  expect(viewRef.current!.state.doc.toString()).toBe('hello world')

  rerender(
    <CodeEditor
      doc="hello again"
      fileId="doc-1"
      extensions={extensions}
      viewRef={viewRef}
    />,
  )
  expect(viewRef.current!.state.doc.toString()).toBe('hello again')
  unmount()
})

test('goes blank while a different file is still loading', async () => {
  const viewRef = { current: null as EditorView | null }
  const { rerender, unmount } = render(
    <CodeEditor
      doc="first"
      fileId="doc-1"
      extensions={extensionsWithHistory}
      viewRef={viewRef}
    />,
  )

  await waitFor(() => expect(viewRef.current).toBeTruthy(), { interval: 1 })

  rerender(
    <CodeEditor
      fileId="doc-2"
      extensions={extensionsWithHistory}
      viewRef={viewRef}
    />,
  )
  expect(viewRef.current!.state.doc.toString()).toBe('')

  rerender(
    <CodeEditor
      doc="second"
      fileId="doc-2"
      extensions={extensionsWithHistory}
      viewRef={viewRef}
    />,
  )
  expect(viewRef.current!.state.doc.toString()).toBe('second')
  unmount()
})

test('shows the next file once it arrives after loading without an id', async () => {
  const viewRef = { current: null as EditorView | null }
  const { rerender, unmount } = render(
    <CodeEditor
      doc="first"
      fileId="doc-1"
      extensions={extensions}
      viewRef={viewRef}
    />,
  )
  await waitFor(() => expect(viewRef.current).toBeTruthy(), { interval: 1 })

  rerender(<CodeEditor extensions={extensions} viewRef={viewRef} />)
  expect(viewRef.current!.state.doc.toString()).toBe('')

  rerender(
    <CodeEditor
      doc="second"
      fileId="doc-2"
      extensions={extensions}
      viewRef={viewRef}
    />,
  )
  expect(viewRef.current!.state.doc.toString()).toBe('second')
  unmount()
})

test('the next file replaces text typed while it was loading', async () => {
  const viewRef = { current: null as EditorView | null }
  const { rerender, unmount } = render(
    <CodeEditor
      doc="first"
      fileId="doc-1"
      extensions={extensionsWithHistory}
      viewRef={viewRef}
    />,
  )

  await waitFor(() => expect(viewRef.current).toBeTruthy(), { interval: 1 })

  rerender(
    <CodeEditor
      fileId="doc-2"
      extensions={extensionsWithHistory}
      viewRef={viewRef}
    />,
  )
  act(() => {
    viewRef.current!.dispatch({ changes: { from: 0, insert: 'stray' } })
  })

  rerender(
    <CodeEditor
      doc="second"
      fileId="doc-2"
      extensions={extensionsWithHistory}
      viewRef={viewRef}
    />,
  )
  expect(viewRef.current!.state.doc.toString()).toBe('second')
  unmount()
})

test('switching the app theme keeps the editor, selection, scroll and undo history', async () => {
  const { createBaseExtensions } =
    await import('@memomori-app/shade/markdown/lib/codemirror/base-extensions')
  const { defaultEditorPreferences } =
    await import('@memomori-app/shade/markdown/state/domain/editor-preferences')
  document.documentElement.style.setProperty(
    '--theme-foreground',
    'light-dark(rgb(1, 2, 3), rgb(4, 5, 6))',
  )
  onTestFinished(() => {
    document.documentElement.style.removeProperty('--theme-foreground')
  })
  const viewRef = { current: null as EditorView | null }
  const themedExtensions = [
    ...createBaseExtensions(defaultEditorPreferences),
    ...scrollableExtensions.slice(1),
  ]
  render(
    <CodeEditor
      doc={scrollableDoc}
      extensions={themedExtensions}
      viewRef={viewRef}
    />,
  )
  const view = viewRef.current!
  act(() =>
    view.dispatch({
      changes: { from: 0, insert: 'edited ' },
      selection: { anchor: 7 },
    }),
  )
  view.scrollDOM.scrollTop = 120
  const scrollTop = view.scrollDOM.scrollTop
  act(() => setThemePreference('dark'))
  expect(viewRef.current).toBe(view)
  expect(view.state.facet(EditorView.darkTheme)).toBe(true)
  expect(view.state.doc.toString()).toBe('edited ' + scrollableDoc)
  expect(view.state.selection.main.anchor).toBe(7)
  expect(view.scrollDOM.scrollTop).toBe(scrollTop)
  act(() => view.focus())
  await waitFor(() => {
    expect(view.dom.querySelector('.cm-cursor')).not.toBeNull()
    expect(
      getComputedStyle(view.dom.querySelector('.cm-cursor')!).borderLeftColor,
    ).toBe('rgb(4, 5, 6)')
  })
  act(() => {
    expect(undo(view)).toBe(true)
  })
  expect(view.state.doc.toString()).toBe(scrollableDoc)
  act(() => setThemePreference('light'))
  expect(view.state.facet(EditorView.darkTheme)).toBe(false)
})
