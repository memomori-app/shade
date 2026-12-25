import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { ShortcutsPreferencesPanel } from '@memomori-app/shade/core/components/organisms/shortcuts-preferences-panel'
import type { Keybindings } from '@memomori-app/shade/core/lib/shortcuts'
import { sampleShortcuts } from '@memomori-app/shade/core/test-fixtures/shortcuts'
import '../../../../.storybook/styles.css'

function setup(bindings: Keybindings = {}) {
  const onChange = vi.fn()
  const view = render(
    <ShortcutsPreferencesPanel
      registry={sampleShortcuts}
      bindings={bindings}
      onChange={onChange}
    />,
  )
  onChange.mockImplementation((next: Keybindings) =>
    view.rerender(
      <ShortcutsPreferencesPanel
        registry={sampleShortcuts}
        bindings={next}
        onChange={onChange}
      />,
    ),
  )
  return { onChange, rerender: onChange.getMockImplementation()! }
}

test('a key pressed while recording replaces the shortcut and never reaches the page', () => {
  const { onChange } = setup()
  const search = vi.fn()
  document.addEventListener('keydown', search, true)

  fireEvent.click(
    screen.getByRole('button', { name: 'Change keys for Delete' }),
  )
  fireEvent.keyDown(document.body, { key: 'Shift', shiftKey: true })
  fireEvent.keyDown(document.body, { key: 'k', ctrlKey: true })

  document.removeEventListener('keydown', search, true)
  expect(search).not.toHaveBeenCalled()
  expect(onChange).toHaveBeenCalledWith({ delete: ['Mod-k'] })
})

test('taking a key from another shortcut says so, and Undo gives it back', () => {
  const { onChange } = setup()

  fireEvent.click(
    screen.getByRole('button', { name: 'Change keys for New note' }),
  )
  fireEvent.keyDown(document.body, { key: 'u' })

  expect(onChange).toHaveBeenLastCalledWith({ newNote: ['u'], upload: [] })
  const status = screen.getByRole('status')
  expect(status.textContent).toBe('Took U from Upload a file. Undo')

  fireEvent.click(within(status).getByRole('button', { name: 'Undo' }))
  expect(onChange).toHaveBeenLastCalledWith({})
})

test('Undo goes away once the shortcuts change elsewhere, so it cannot revert that change', () => {
  const { rerender } = setup()

  fireEvent.click(
    screen.getByRole('button', { name: 'Change keys for New note' }),
  )
  fireEvent.keyDown(document.body, { key: 'u' })
  expect(screen.getByRole('button', { name: 'Undo' })).toBeTruthy()

  rerender({ newNote: ['u'], upload: [], zen: ['Mod-k'] })
  expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull()
})

test('recording a second shortcut stops the first when no blur does, as in Safari', () => {
  const { onChange } = setup()

  fireEvent.click(
    screen.getByRole('button', { name: 'Change keys for Delete' }),
  )
  fireEvent.click(
    screen.getByRole('button', { name: 'Change keys for Zen mode' }),
  )
  expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(1)
  fireEvent.keyDown(document.body, { key: 'k', ctrlKey: true })

  expect(onChange).toHaveBeenCalledTimes(1)
  expect(Object.keys(onChange.mock.lastCall![0])).toEqual(['zen'])
})

test('Esc stops recording without binding it', () => {
  const { onChange } = setup()

  fireEvent.click(
    screen.getByRole('button', { name: 'Change keys for Zen mode' }),
  )
  fireEvent.keyDown(document.body, { key: 'Escape' })
  fireEvent.keyDown(document.body, { key: 'j', ctrlKey: true })

  expect(onChange).not.toHaveBeenCalled()
  expect(
    screen.getByRole('button', { name: 'Change keys for Zen mode' }),
  ).toBeTruthy()
})

test('recording moves nothing, so the row under the pointer stays there', () => {
  setup({ zen: ['Mod-j'] })
  const button = screen.getByRole('button', {
    name: 'Change keys for Zen mode',
  })
  fireEvent.click(button)
  fireEvent.keyDown(document.body, { key: 'z' })
  expect(screen.getByRole('status').textContent).toMatch(/while you type/)
  const boxes = () =>
    [...screen.getAllByRole('group'), ...screen.getAllByRole('button')].map(
      (element) => element.getBoundingClientRect().toJSON(),
    )
  const before = boxes()

  fireEvent.click(button)

  expect(button.getAttribute('aria-pressed')).toBe('true')
  expect(boxes()).toEqual(before)
})

test('a plain letter for a shortcut that fires while typing is refused with a reason', () => {
  const { onChange } = setup()

  fireEvent.click(
    screen.getByRole('button', { name: 'Change keys for Zen mode' }),
  )
  fireEvent.keyDown(document.body, { key: 'z' })

  expect(onChange).not.toHaveBeenCalled()
  expect(screen.getByRole('status').textContent).toMatch(/while you type/)
})

test('a changed row resets to its default, and Reset all appears only once something changed', () => {
  const { onChange } = setup({ zen: ['Mod-j'], newNote: ['q'] })
  const row = screen.getByRole('group', { name: 'Zen mode' })

  fireEvent.click(
    within(row).getByRole('button', { name: /^Reset Zen mode to/ }),
  )
  expect(onChange).toHaveBeenLastCalledWith({ newNote: ['q'] })

  fireEvent.click(screen.getByRole('button', { name: 'Reset all' }))
  expect(onChange).toHaveBeenLastCalledWith({})
  expect(screen.queryByRole('button', { name: 'Reset all' })).toBeNull()
  expect(screen.queryByRole('button', { name: /^Reset .* to / })).toBeNull()
})

test('a section Reset puts back only that section and stays disabled until something in it changes', () => {
  const { onChange } = setup({ zen: ['Mod-j'], newNote: ['q'] })
  const general = screen.getByRole('button', {
    name: 'Reset General shortcuts',
  }) as HTMLButtonElement
  const editor = screen.getByRole('button', {
    name: 'Reset Editor shortcuts',
  }) as HTMLButtonElement

  expect(general.disabled).toBe(true)
  fireEvent.click(editor)

  expect(onChange).toHaveBeenLastCalledWith({ newNote: ['q'] })
  expect(editor.disabled).toBe(true)
})
