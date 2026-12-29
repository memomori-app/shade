import { afterEach, expect, test } from 'vitest'
import type { EditorView } from '@codemirror/view'
import {
  createShortcuts,
  provideShortcuts,
  setKeybindings,
} from '@memomori-app/shade/core/lib/shortcuts'
import {
  cmBinding,
  shortcutBinding,
} from '@memomori-app/shade/markdown/lib/component-shortcuts'

afterEach(() => {
  setKeybindings({})
  provideShortcuts(null)
})

test('the components follow a binding set by an app with a registry of its own', () => {
  const format = cmBinding('format', () => true)
  const chosen = new KeyboardEvent('keydown', { key: 'g', ctrlKey: true })
  expect(format.any?.({} as EditorView, chosen)).toBe(false)
  setKeybindings({ format: ['Mod-g'] })
  expect(format.any?.({} as EditorView, chosen)).toBe(true)
})

test('the components take their default keys from the registry an app provides', () => {
  provideShortcuts(
    createShortcuts({
      groups: ['Writing'],
      shortcuts: {
        format: { keys: ['Mod-g'], label: 'Tidy up', group: 'Writing' },
      },
    }),
  )
  const format = cmBinding('format', () => true)
  const press = (init: KeyboardEventInit) =>
    format.any?.({} as EditorView, new KeyboardEvent('keydown', init))

  expect(press({ key: 'g', ctrlKey: true })).toBe(true)
  expect(press({ key: 'f', shiftKey: true, altKey: true })).toBe(false)
  expect(shortcutBinding('format')).toEqual(['Mod-g'])
  expect(shortcutBinding('bold')).toEqual(['Mod-b'])
})
