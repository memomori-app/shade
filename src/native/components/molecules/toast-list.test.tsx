import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { notifyToast } from '@memomori-app/shade/core/state/contexts/toast-store'
import { ThemeProvider } from '@memomori-app/shade/native/state/contexts/theme-context'
import { ToastProvider } from '@memomori-app/shade/native/state/contexts/toast-context'

afterEach(() => vi.useRealTimers())

function setup() {
  vi.useFakeTimers()
  render(
    <SafeAreaProvider initialMetrics={null}>
      <ThemeProvider>
        <ToastProvider>{null}</ToastProvider>
      </ThemeProvider>
    </SafeAreaProvider>,
  )
}

test('a toast leaves by itself', () => {
  setup()
  act(() => notifyToast('Saved'))
  expect(screen.queryByText('Saved')).not.toBeNull()

  act(() => void vi.advanceTimersByTime(3000))
  expect(screen.queryByText('Saved')).toBeNull()
})

test('a toast waits while a finger is on it', () => {
  setup()
  act(() => notifyToast('Saved'))
  const target = screen.getByText('Saved')
  const changedTouches = [new Touch({ identifier: 0, target })]
  fireEvent.touchStart(target, { changedTouches })
  act(() => void vi.advanceTimersByTime(60_000))
  expect(screen.queryByText('Saved')).not.toBeNull()

  fireEvent.touchEnd(target, { changedTouches })
  act(() => void vi.advanceTimersByTime(3000))
  expect(screen.queryByText('Saved')).toBeNull()
})

test('an action runs and takes its toast with it', () => {
  setup()
  const onClick = vi.fn()
  act(() => notifyToast('Deleted', undefined, { label: 'Undo', onClick }))
  fireEvent.click(screen.getByRole('button', { name: 'Undo' }))

  expect(onClick).toHaveBeenCalledOnce()
  expect(screen.queryByText('Deleted')).toBeNull()
})
