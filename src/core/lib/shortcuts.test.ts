import { afterEach, describe, expect, test } from 'vitest'
import {
  comboFromEvent,
  createShortcuts,
  setKeybindings,
} from '@memomori-app/shade/core/lib/shortcuts'
import { sampleShortcuts } from '@memomori-app/shade/core/test-fixtures/shortcuts'

afterEach(() => setKeybindings({}))

function press(key: string, modifiers: Partial<KeyboardEventInit> = {}) {
  return new KeyboardEvent('keydown', { key, ...modifiers })
}

describe('number keys', () => {
  const { matchesShortcut } = createShortcuts({
    groups: ['General'],
    shortcuts: {
      plain: { keys: ['Mod-7'], label: 'Plain', group: 'General' },
      shifted: { keys: ['Mod-Shift-7'], label: 'Shifted', group: 'General' },
      alted: { keys: ['Mod-Alt-2'], label: 'Alted', group: 'General' },
      symbol: { keys: ['Shift-?'], label: 'Symbol', group: 'General' },
    },
  })

  test('match by position when Shift or Option types a symbol instead', () => {
    const shifted = press('&', {
      code: 'Digit7',
      ctrlKey: true,
      shiftKey: true,
    })
    expect(matchesShortcut(shifted, 'shifted')).toBe(true)
    expect(matchesShortcut(shifted, 'plain')).toBe(false)
    expect(comboFromEvent(shifted)).toBe('Mod-Shift-7')

    const option = press('™', { code: 'Digit2', metaKey: true, altKey: true })
    expect(matchesShortcut(option, 'alted')).toBe(true)
    expect(comboFromEvent(option)).toBe('Mod-Alt-2')
  })

  test('without Shift do not match a combo that asks for it', () => {
    const plain = press('7', { code: 'Digit7', ctrlKey: true })
    expect(matchesShortcut(plain, 'plain')).toBe(true)
    expect(matchesShortcut(plain, 'shifted')).toBe(false)
  })

  test('leave AltGr free to type its symbol', () => {
    const altGr = press('²', { code: 'Digit2', ctrlKey: true, altKey: true })
    expect(matchesShortcut(altGr, 'alted')).toBe(false)
  })

  test('a symbol matches whatever Shift does', () => {
    expect(matchesShortcut(press('?', { shiftKey: true }), 'symbol')).toBe(true)
  })
})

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

  test('a key someone chose stays theirs when a later version gives it to another action', () => {
    const { normalizeKeybindings } = createShortcuts({
      groups: ['Editor'],
      shortcuts: {
        format: { keys: ['Mod-j'], label: 'Format', group: 'Editor' },
        italic: { keys: ['Mod-i', 'Mod-u'], label: 'Italic', group: 'Editor' },
        bold: { keys: ['Mod-b'], label: 'Bold', group: 'Editor' },
      },
    })
    expect(normalizeKeybindings({ format: ['Mod-I'] })).toEqual({
      format: ['Mod-I'],
      italic: ['Mod-u'],
    })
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
