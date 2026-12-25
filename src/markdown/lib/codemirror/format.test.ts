import { describe, expect, test, vi } from 'vitest'
import {
  EditorSelection,
  EditorState,
  type TransactionSpec,
} from '@codemirror/state'
import {
  formatTargetFacet,
  formatDocumentCommand,
  formatEditorDocument,
  formatFailureMessage,
} from '@memomori-app/shade/markdown/lib/codemirror/format'
import type { EditorView } from '@codemirror/view'
import { createExtensions } from '@memomori-app/shade/markdown/lib/codemirror/base-extensions'
import { createCodeExtensions } from '@memomori-app/shade/markdown/lib/codemirror/code-extensions'
import { defaultEditorPreferences } from '@memomori-app/shade/markdown/state/domain/editor-preferences'

const notifyToast = vi.hoisted(() => vi.fn())
vi.mock('@memomori-app/shade/core/state/contexts/toast-context', () => ({
  notifyToast,
}))

function createView(
  doc: string,
  extensions: import('@codemirror/state').Extension[] = [],
  selection?: { anchor: number; head?: number },
) {
  let state = EditorState.create({
    doc,
    extensions: [
      formatTargetFacet.of({ kind: 'markdown', fileName: 'note.md' }),
      extensions,
    ],
    selection: selection
      ? EditorSelection.single(selection.anchor, selection.head)
      : undefined,
  })
  const view = {
    get state() {
      return state
    },
    dispatch(spec: TransactionSpec) {
      state = state.update(spec).state
    },
  } as unknown as EditorView
  return {
    view,
    getState() {
      return state
    },
  }
}

describe('formatEditorDocument', () => {
  test.each([
    ['note', createExtensions],
    ['code', createCodeExtensions],
  ])('locks the %s editor until formatting ends', async (_, create) => {
    const editor = createView('-   a', create(defaultEditorPreferences))
    const formatting = formatEditorDocument(editor.view)
    expect(editor.getState().readOnly).toBe(true)

    expect(await formatting).toBe('formatted')
    expect(editor.getState().readOnly).toBe(false)
  })

  test('does not overwrite a document replaced while formatting', async () => {
    const editor = createView('-   original')
    const formatting = formatEditorDocument(editor.view)
    editor.view.dispatch({
      changes: { from: 0, to: editor.getState().doc.length, insert: 'new' },
    })

    expect(await formatting).toBe('skipped')
    expect(editor.getState().doc.toString()).toBe('new')
  })

  test('formats the note and keeps the cursor on its line', async () => {
    const source = '-   a\n-   b'
    const editor = createView(source, [], { anchor: 6 })
    await formatEditorDocument(editor.view)
    const formatted = editor.getState().doc.toString()
    expect(formatted).toBe('- a\n- b\n')
    expect(editor.getState().selection.main.anchor).toBe(
      formatted.indexOf('- b'),
    )
  })

  test('clamps a selection to the shorter formatted line', async () => {
    const editor = createView('-   a', [], { anchor: 4, head: 5 })
    await formatEditorDocument(editor.view)
    const sel = editor.getState().selection.main
    expect(sel.anchor).toBe(3)
    expect(sel.head).toBe(3)
  })

  test('leaves a file with no formatter alone', async () => {
    const editor = createView('x  =  1', [
      formatTargetFacet.of({ kind: 'text', fileName: 'script.py' }),
    ])
    expect(await formatEditorDocument(editor.view)).toBe('skipped')
    expect(editor.getState().doc.toString()).toBe('x  =  1')
  })

  test('formats code by the file name the editor carries', async () => {
    const editor = createView('{"a":1}', [
      formatTargetFacet.of({ kind: 'text', fileName: 'data.json' }),
    ])
    expect(await formatEditorDocument(editor.view)).toBe('formatted')
    expect(editor.getState().doc.toString()).toBe('{ "a": 1 }\n')
  })

  test('an already formatted file reports it changed nothing', async () => {
    const editor = createView('- a\n')
    expect(await formatEditorDocument(editor.view)).toBe('unchanged')
  })

  test('skips read-only editors', async () => {
    const editor = createView('-   a', [EditorState.readOnly.of(true)])
    const handled = await formatEditorDocument(editor.view)
    expect(handled).toBe('skipped')
    expect(editor.getState().doc.toString()).toBe('-   a')
  })
})

describe('formatFailureMessage', () => {
  test('names the first line of the parser error', () => {
    expect(
      formatFailureMessage(
        new SyntaxError('Unexpected token (1:6)\n> 1 | {"a":'),
      ),
    ).toBe('Could not format: Unexpected token (1:6)')
    expect(formatFailureMessage('boom')).toBe('Could not format this file')
  })
})

describe('formatDocumentCommand', () => {
  test('returns false when editor is read only', () => {
    const editor = createView('-   a', [EditorState.readOnly.of(true)])
    expect(formatDocumentCommand(editor.view)).toBe(false)
  })

  test('a file that fails to parse tells the reader instead of the console', async () => {
    const editor = createView('{"a":', [
      formatTargetFacet.of({ kind: 'text', fileName: 'data.json' }),
    ])
    expect(formatDocumentCommand(editor.view)).toBe(true)
    await vi.waitFor(() =>
      expect(notifyToast).toHaveBeenCalledWith(
        expect.stringMatching(/^Could not format: /),
      ),
    )
  })
})
