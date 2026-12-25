import { expect, onTestFinished, test } from 'vitest'
import { EditorView } from '@codemirror/view'
import { EditorState } from '@codemirror/state'
import { language } from '@codemirror/language'
import {
  configureLanguage,
  createCodeExtensions,
} from '@memomori-app/shade/markdown/lib/codemirror/code-extensions'
import { defaultEditorPreferences } from '@memomori-app/shade/markdown/state/domain/editor-preferences'

test('a slow language load does not reach the file opened after it', async () => {
  const view = new EditorView({
    state: EditorState.create({
      extensions: createCodeExtensions(defaultEditorPreferences),
    }),
  })
  onTestFinished(() => view.destroy())

  const slow = configureLanguage(view, 'paper.tex')
  await configureLanguage(view, 'notes.txt')
  await slow

  expect(view.state.facet(language)).toBeNull()
})
