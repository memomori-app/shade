import { fireEvent, render, screen } from '@testing-library/react'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { expect, test, vi } from 'vitest'
import type { UploadSummary } from '@memomori-app/shade/file/state/domain/upload'
import { UploadProgress } from '@memomori-app/shade/native/components/organisms/upload-progress'
import { ThemeProvider } from '@memomori-app/shade/native/state/contexts/theme-context'

const summary: UploadSummary = {
  total: 2,
  finished: 1,
  failed: 0,
  bytesTotal: 200,
  bytesLoaded: 100,
  allDone: false,
  startedAt: 1,
  halted: null,
}

function uploads(overrides: Partial<UploadSummary>, onClose = () => {}) {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <UploadProgress
          entries={[]}
          summary={{ ...summary, ...overrides }}
          onClose={onClose}
          onCancel={() => {}}
          onRemove={() => {}}
          onRetryFailed={() => {}}
        />
      </ThemeProvider>
    </SafeAreaProvider>
  )
}

test('uploads go on behind a pill until the next batch starts', async () => {
  const { rerender } = render(uploads({}))
  fireEvent.click(screen.getByRole('button', { name: 'Minimize' }))
  expect(
    await screen.findByRole('button', { name: 'Show uploads, 1/2' }),
  ).toBeTruthy()

  rerender(uploads({ startedAt: 2 }))
  expect(screen.queryByRole('button', { name: /^Show uploads/ })).toBeNull()
  expect(await screen.findByRole('button', { name: 'Minimize' })).toBeTruthy()
})

test('uploads close only once they are done', () => {
  const onClose = vi.fn()
  const close = () => {
    const buttons = screen.getAllByRole('button', { name: 'Close' })
    fireEvent.click(buttons[buttons.length - 1])
  }
  const { rerender } = render(uploads({}, onClose))
  close()
  expect(onClose).not.toHaveBeenCalled()

  rerender(uploads({ allDone: true }, onClose))
  close()
  expect(onClose).toHaveBeenCalledOnce()
})
