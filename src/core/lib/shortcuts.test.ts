import { afterEach, describe, expect, test } from 'vitest'
import {
  createShortcuts,
  setKeybindings,
} from '@memomori-app/shade/core/lib/shortcuts'
import { sampleShortcuts } from '@memomori-app/shade/core/test-fixtures/shortcuts'

afterEach(() => setKeybindings({}))

function press(key: string, modifiers: Partial<KeyboardEventInit> = {}) {
  return new KeyboardEvent('keydown', { key, ...modifiers })
}

describe('createShortcuts', () => {
  test('finds the shortcut a key press belongs to, with the keys the user chose', () => {
    expect(sampleShortcuts.shortcutFor(press('n'))).toBe('newNote')
    setKeybindings({ newNote: ['q'] })
    expect(sampleShortcuts.shortcutFor(press('n'))).toBeUndefined()
    expect(sampleShortcuts.shortcutFor(press('q'))).toBe('newNote')
  })

  test('an unlisted shortcut stays out of the list and cannot be rebound', () => {
    expect(
      sampleShortcuts.listedShortcuts('Editor').map(({ id }) => id),
    ).toEqual(['zen'])
    expect(
      sampleShortcuts.normalizeKeybindings({ save: ['Mod-j'], gone: ['x'] }),
    ).toEqual({})
  })

  test('an app names the keys it cannot give away, and who keeps them', () => {
    const { comboProblem, reservedBy } = createShortcuts({
      groups: ['General'],
      shortcuts: { quit: { keys: [], label: 'Quit', group: 'General' } },
      reserved: ['Mod-q'],
      reservedBy: 'The system',
    })
    expect(comboProblem('quit', 'Mod-q')).toBe('reserved')
    expect(comboProblem('quit', 'Mod-w')).toBeNull()
    expect(reservedBy).toBe('The system')
  })
})
