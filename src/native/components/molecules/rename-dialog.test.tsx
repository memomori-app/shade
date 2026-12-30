import { fireEvent, render, screen } from '@testing-library/react'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { expect, test, vi } from 'vitest'
import { RenameDialog } from '@memomori-app/shade/native/components/molecules/rename-dialog'
import { ThemeProvider } from '@memomori-app/shade/native/state/contexts/theme-context'

function rename(to: string, keepExtension: boolean) {
  const onSubmit = vi.fn()
  const onClose = vi.fn()
  render(
    <SafeAreaProvider>
      <ThemeProvider>
        <RenameDialog
          open
          name="ferns.md"
          keepExtension={keepExtension}
          onSubmit={onSubmit}
          onClose={onClose}
        />
      </ThemeProvider>
    </SafeAreaProvider>,
  )
  fireEvent.change(screen.getByRole('textbox'), { target: { value: to } })
  fireEvent.click(screen.getByRole('button', { name: 'Rename' }))
  return { onSubmit, onClose }
}

test('the extension stays out of the field and on the name', () => {
  const { onSubmit } = rename('moss', true)
  expect(onSubmit).toHaveBeenCalledExactlyOnceWith('moss.md')
})

test('without keepExtension the whole name can change', () => {
  const { onSubmit } = rename('moss.txt', false)
  expect(onSubmit).toHaveBeenCalledExactlyOnceWith('moss.txt')
})

test('an unchanged name closes without renaming', () => {
  const { onSubmit, onClose } = rename('ferns ', true)
  expect(onSubmit).not.toHaveBeenCalled()
  expect(onClose).toHaveBeenCalledOnce()
})
