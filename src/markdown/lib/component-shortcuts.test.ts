import { afterEach, expect, test } from 'vitest'
import type { EditorView } from '@codemirror/view'
import { setKeybindings } from '@memomori-app/shade/core/lib/shortcuts'
import { cmBinding } from '@memomori-app/shade/markdown/lib/component-shortcuts'

afterEach(() => setKeybindings({}))

test('the components follow a binding set by an app with a registry of its own', () => {
  const format = cmBinding('format', () => true)
  const chosen = new KeyboardEvent('keydown', { key: 'g', ctrlKey: true })
  expect(format.any?.({} as EditorView, chosen)).toBe(false)
  setKeybindings({ format: ['Mod-g'] })
  expect(format.any?.({} as EditorView, chosen)).toBe(true)
})
