import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { Message } from '@memomori-app/shade/core/components/atoms/message'

test('a message that can be retried is announced as an alert', () => {
  const onRetry = vi.fn()
  render(<Message title="Could not load" onRetry={onRetry} />)

  expect(screen.getByRole('alert').textContent).toContain('Could not load')
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
  expect(onRetry).toHaveBeenCalledOnce()
})

test('an empty state is not announced as an alert', () => {
  render(<Message title="No files yet." />)

  expect(screen.queryByRole('alert')).toBeNull()
})
