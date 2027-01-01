import { useRef } from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { Bubble } from '@memomori-app/shade/core/components/atoms/bubble'
import '../../../../test-styles.css'

function Corner({
  onClose,
  duration,
}: {
  onClose: () => void
  duration?: number
}) {
  const anchor = useRef<HTMLButtonElement>(null)
  return (
    <>
      <input />
      <button
        ref={anchor}
        style={{ position: 'fixed', top: 8, right: 8, width: 36, height: 36 }}
      >
        Lock
      </button>
      <Bubble open anchor={anchor} duration={duration} onClose={onClose}>
        This file is locked
      </Bubble>
    </>
  )
}

test('in a corner it stays on the screen, with its tail on the anchor', async () => {
  const { baseElement } = render(<Corner onClose={() => {}} />)
  await waitFor(() => {
    const bubble = screen.getByRole('status').getBoundingClientRect()
    const tail = baseElement.querySelector('svg')!.getBoundingClientRect()
    const lock = screen.getByText('Lock').getBoundingClientRect()
    expect(bubble.right).toBeLessThanOrEqual(window.innerWidth)
    const gap = tail.x + tail.width / 2 - (lock.x + lock.width / 2)
    expect(Math.abs(gap)).toBeLessThan(2)
  })
})

test('it leaves the focus where it was, and Escape closes it', async () => {
  const onClose = vi.fn()
  render(<Corner onClose={onClose} />)
  screen.getByRole('textbox').focus()
  await screen.findByRole('status')
  expect(document.activeElement).toBe(screen.getByRole('textbox'))

  fireEvent.keyDown(document.activeElement!, { key: 'Escape' })
  expect(onClose).toHaveBeenCalledOnce()
})

test('it closes once its time is up', async () => {
  const onClose = vi.fn()
  render(<Corner duration={20} onClose={onClose} />)
  await waitFor(() => expect(onClose).toHaveBeenCalledOnce())
})
