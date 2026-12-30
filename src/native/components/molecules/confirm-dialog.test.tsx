import type { ComponentProps } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { ConfirmDialog } from '@memomori-app/shade/native/components/molecules/confirm-dialog'
import { ThemeProvider } from '@memomori-app/shade/native/state/contexts/theme-context'

function show(props: Partial<ComponentProps<typeof ConfirmDialog>>) {
  const handlers = { onClose: vi.fn(), onConfirm: vi.fn() }
  render(
    <SafeAreaProvider>
      <ThemeProvider>
        <ConfirmDialog
          open
          title="Delete ferns?"
          description="You cannot undo this."
          confirmLabel="Delete"
          {...handlers}
          {...props}
        />
      </ThemeProvider>
    </SafeAreaProvider>,
  )
  return handlers
}

const press = (name: string) =>
  fireEvent.click(screen.getByRole('button', { name }))

test('confirms only once the text matches', () => {
  const { onConfirm } = show({ requireText: 'ferns' })
  press('Delete')
  expect(onConfirm).not.toHaveBeenCalled()

  fireEvent.change(screen.getByLabelText('Type ferns to confirm'), {
    target: { value: 'ferns' },
  })
  press('Delete')
  expect(onConfirm).toHaveBeenCalledOnce()
})

test('stays open while the action runs', () => {
  const { onClose, onConfirm } = show({ pending: true })
  press('Close')
  press('Cancel')
  press('Delete')

  expect(onClose).not.toHaveBeenCalled()
  expect(onConfirm).not.toHaveBeenCalled()
})

test('the words stay as they were while the dialog leaves', () => {
  const dialog = (open: boolean, title: string) => (
    <SafeAreaProvider>
      <ThemeProvider>
        <ConfirmDialog
          open={open}
          title={title}
          description=""
          onClose={() => {}}
          onConfirm={() => {}}
        />
      </ThemeProvider>
    </SafeAreaProvider>
  )
  const { rerender } = render(dialog(true, 'Delete ferns.md?'))
  rerender(dialog(false, 'Delete ?'))

  expect(screen.queryByText('Delete ?')).toBeNull()
})
