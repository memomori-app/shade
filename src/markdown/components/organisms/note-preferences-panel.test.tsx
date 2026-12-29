import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { NotePreferencesPanel } from '@memomori-app/shade/markdown/components/organisms/note-preferences-panel'
import { defaultEditorPreferences } from '@memomori-app/shade/markdown/state/domain/editor-preferences'
import { defaultSidePanels } from '@memomori-app/shade/markdown/state/domain/side-panels'

function setup() {
  const togglePreference = vi.fn()
  const onSidePanelsChange = vi.fn()
  render(
    <NotePreferencesPanel
      preferences={defaultEditorPreferences}
      togglePreference={togglePreference}
      onSidePanelsChange={onSidePanelsChange}
    />,
  )
  return { togglePreference, onSidePanelsChange }
}

test.each([
  ['Toolbar in Live view', 'toolbar'],
  ['Preview links on hover', 'linkPreview'],
])('%s starts on and reports the preference it owns', (name, key) => {
  const { togglePreference } = setup()
  const control = screen.getByRole('switch', { name })

  expect(control.getAttribute('aria-checked')).toBe('true')
  fireEvent.click(control)
  expect(togglePreference).toHaveBeenCalledExactlyOnceWith(key)
})

test('each side panel section turns on and off by itself', () => {
  const { onSidePanelsChange } = setup()

  fireEvent.click(screen.getByRole('switch', { name: 'Metadata' }))
  expect(onSidePanelsChange).toHaveBeenLastCalledWith({
    ...defaultSidePanels,
    metadata: true,
  })
  fireEvent.click(screen.getByRole('switch', { name: 'On this page' }))
  expect(onSidePanelsChange).toHaveBeenLastCalledWith({
    ...defaultSidePanels,
    outline: false,
  })
})
