import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { Button } from '@memomori-app/shade/native/components/atoms/button'
import { ActionMenu } from '@memomori-app/shade/native/components/molecules/action-menu'
import { ThemeProvider } from '@memomori-app/shade/native/state/contexts/theme-context'

function open(onPress: () => void) {
  render(
    <SafeAreaProvider>
      <ThemeProvider>
        <ActionMenu
          actions={[{ key: 'rename', label: 'Rename', onPress }]}
          trigger={(show) => <Button onPress={show}>Actions</Button>}
        />
      </ThemeProvider>
    </SafeAreaProvider>,
  )
  fireEvent.click(screen.getByRole('button', { name: 'Actions' }))
}

test('an action runs once the sheet has gone, so it can open a dialog on iOS', async () => {
  const onPress = vi.fn(() => expect(screen.queryByRole('dialog')).toBeNull())
  open(onPress)
  fireEvent.click(await screen.findByRole('button', { name: 'Rename' }))

  await waitFor(() => expect(onPress).toHaveBeenCalledOnce())
})

test('closing the sheet runs nothing', async () => {
  const onPress = vi.fn()
  open(onPress)
  fireEvent.click(await screen.findByRole('button', { name: 'Close' }))

  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  expect(onPress).not.toHaveBeenCalled()
})
