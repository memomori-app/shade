import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { EditorPreferencesPanel } from '@memomori-app/shade/markdown/components/organisms/editor-preferences-panel'
import { defaultSidePanels } from '@memomori-app/shade/markdown/state/domain/side-panels'
import {
  defaultEditorPreferences,
  type EditorPreferences,
  type EditorToggle,
} from '@memomori-app/shade/markdown/state/domain/editor-preferences'
import '../../../../.storybook/styles.css'

function setup(overrides: Partial<EditorPreferences> = {}) {
  const togglePreference = vi.fn()
  const onSidePanelsChange = vi.fn()
  const preferences = { ...defaultEditorPreferences, ...overrides }
  render(
    <EditorPreferencesPanel
      preferences={preferences}
      togglePreference={togglePreference}
      onSidePanelsChange={onSidePanelsChange}
    />,
  )
  // Each row is `<label> <switch>`; the switch is the label's next sibling.
  const toggleFor = (label: string) => {
    const row = screen.getByText(label).parentElement
    if (!row) throw new Error(`no row for ${label}`)
    const control = row.querySelector('[role="switch"]')
    if (!control) throw new Error(`no toggle for ${label}`)
    return control
  }
  return { togglePreference, toggleFor, onSidePanelsChange }
}

describe('EditorPreferencesPanel', () => {
  test('each toggle reports the preference key it owns', () => {
    const { togglePreference, toggleFor } = setup()

    const rows: [string, EditorToggle][] = [
      ['Code folding', 'gutter'],
      ['Show line number', 'lineNumber'],
      ['Auto close tag', 'autoCloseTag'],
      ['Line wrapping', 'lineWrapping'],
      ['Disable split view', 'disableSplitView'],
      ['Sync scroll', 'syncScroll'],
      ['Sync scroll on click', 'syncCursor'],
      ['Vim', 'vimMode'],
      ['Preview links on hover', 'linkPreview'],
    ]

    for (const [label, key] of rows) {
      fireEvent.click(toggleFor(label))
      expect(togglePreference).toHaveBeenLastCalledWith(key)
    }
    expect(togglePreference).toHaveBeenCalledTimes(rows.length)
  })

  test('a switch is on for enabled preferences and off for disabled ones', () => {
    const { toggleFor } = setup({ gutter: true, lineWrapping: false })

    expect(toggleFor('Code folding').getAttribute('aria-checked')).toBe('true')
    expect(toggleFor('Line wrapping').getAttribute('aria-checked')).toBe(
      'false',
    )
  })

  test('link previews on hover start on', () => {
    const { toggleFor } = setup()

    expect(
      toggleFor('Preview links on hover').getAttribute('aria-checked'),
    ).toBe('true')
  })

  test('relative number is only clickable while line numbers are on', () => {
    const off = setup({ lineNumber: false })
    expect(off.toggleFor('Relative number').hasAttribute('data-disabled')).toBe(
      true,
    )
    fireEvent.click(off.toggleFor('Relative number'))
    expect(off.togglePreference).not.toHaveBeenCalled()

    cleanup()

    const on = setup({ lineNumber: true })
    expect(on.toggleFor('Relative number').hasAttribute('data-disabled')).toBe(
      false,
    )
    fireEvent.click(on.toggleFor('Relative number'))
    expect(on.togglePreference).toHaveBeenCalledWith('relativeNumber')
  })

  test('highlight node is only clickable while cursor sync is on', () => {
    const off = setup({ syncCursor: false })
    expect(off.toggleFor('Highlight node').hasAttribute('data-disabled')).toBe(
      true,
    )

    cleanup()

    const on = setup({ syncCursor: true })
    fireEvent.click(on.toggleFor('Highlight node'))
    expect(on.togglePreference).toHaveBeenCalledWith(
      'highlightNodeOnScrollSync',
    )
  })

  test('the vim enter-newline option is only clickable while vim mode is on', () => {
    const off = setup({ vimMode: false })
    expect(
      off.toggleFor('Enter creates new line').hasAttribute('data-disabled'),
    ).toBe(true)

    cleanup()

    const on = setup({ vimMode: true })
    fireEvent.click(on.toggleFor('Enter creates new line'))
    expect(on.togglePreference).toHaveBeenCalledWith('vimEnterNewLine')
  })

  test('scroll sync on scroll does not gate the highlight-node child', () => {
    const { toggleFor } = setup({ syncScroll: false, syncCursor: true })

    expect(toggleFor('Highlight node').hasAttribute('data-disabled')).toBe(
      false,
    )
  })

  test('each side panel section picks a side or turns off, and the group resets them all', () => {
    const { onSidePanelsChange } = setup()

    expect(
      screen
        .getAllByRole('radiogroup')
        .map(
          (group) =>
            document.getElementById(group.getAttribute('aria-labelledby')!)
              ?.textContent,
        ),
    ).toEqual([
      'On this page',
      'Also here',
      'Metadata',
      'Internal links',
      'External links',
      'Linked from',
    ])

    fireEvent.click(
      within(
        screen.getByRole('radiogroup', { name: 'On this page' }),
      ).getByRole('radio', { name: 'Left' }),
    )
    expect(onSidePanelsChange).toHaveBeenLastCalledWith({
      ...defaultSidePanels,
      outline: 'left',
    })

    expect(
      screen.getByRole('button', { name: 'Reset' }).hasAttribute('disabled'),
    ).toBe(true)

    cleanup()
    const moved = setup({
      sidePanels: { ...defaultSidePanels, metadata: 'left' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect(moved.onSidePanelsChange).toHaveBeenLastCalledWith(defaultSidePanels)
  })

  test('the Reset button lines up with the right edge of the controls below it', () => {
    setup()

    const reset = screen.getByRole('button', { name: 'Reset' })
    const control = screen.getByRole('radiogroup', { name: 'On this page' })

    expect(reset.getBoundingClientRect().right).toBeCloseTo(
      control.getBoundingClientRect().right,
      0,
    )
  })
})
