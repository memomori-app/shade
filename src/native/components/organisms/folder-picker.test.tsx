import { fireEvent, render, screen } from '@testing-library/react'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { expect, test, vi } from 'vitest'
import { FolderPicker } from '@memomori-app/shade/native/components/organisms/folder-picker'
import { ThemeProvider } from '@memomori-app/shade/native/state/contexts/theme-context'

test('expanding a folder does not pick it, and the current one cannot be picked', () => {
  const onPick = vi.fn()
  const onToggle = vi.fn()
  const garden = { id: 'garden', label: 'Garden', expanded: false }
  const kitchen = { id: 'kitchen', label: 'Kitchen', disabled: true }
  render(
    <SafeAreaProvider>
      <ThemeProvider>
        <FolderPicker
          open
          tree
          title="Move"
          label="Find a folder"
          placeholder=""
          query=""
          rows={[garden, kitchen]}
          onQueryChange={() => {}}
          onPick={onPick}
          onToggle={onToggle}
          onClose={() => {}}
        />
      </ThemeProvider>
    </SafeAreaProvider>,
  )
  fireEvent.click(screen.getByRole('button', { name: 'Expand Garden' }))
  expect(onToggle).toHaveBeenCalledExactlyOnceWith(garden)
  expect(onPick).not.toHaveBeenCalled()

  fireEvent.click(screen.getByRole('button', { name: 'Kitchen' }))
  expect(onPick).not.toHaveBeenCalled()

  fireEvent.click(screen.getByRole('button', { name: 'Garden' }))
  expect(onPick).toHaveBeenCalledExactlyOnceWith(garden)
})
