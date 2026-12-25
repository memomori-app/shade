import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { CopyButton } from '@memomori-app/shade/core/components/molecules/copy-button'
import { ToastProvider } from '@memomori-app/shade/core/state/contexts/toast-context'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('CopyButton', () => {
  test('turns to a check after a copy, then back', async () => {
    vi.useFakeTimers()
    const writeText = vi
      .spyOn(navigator.clipboard, 'writeText')
      .mockResolvedValue()
    const { container } = render(<CopyButton text="hello" label="Copy link" />)

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copy link' }))
    })

    expect(writeText).toHaveBeenCalledWith('hello')
    expect(screen.getByRole('button', { name: 'Copied' })).toBeTruthy()
    expect(container.querySelector('.lucide-check')).not.toBeNull()

    act(() => {
      vi.advanceTimersByTime(2000)
    })

    expect(screen.getByRole('button', { name: 'Copy link' })).toBeTruthy()
    expect(container.querySelector('.lucide-check')).toBeNull()
  })

  test('a refused clipboard shows no check and says so', async () => {
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(
      new Error('not allowed'),
    )
    const { container } = render(
      <ToastProvider>
        <CopyButton text="hello" label="Copy link" />
      </ToastProvider>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Copy link' }))

    expect(await screen.findByText("Couldn't copy")).toBeTruthy()
    expect(container.querySelector('.lucide-check')).toBeNull()
  })
})
