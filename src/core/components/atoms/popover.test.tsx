import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { Popover } from '@memomori-app/shade/core/components/atoms/popover'
import '../../../../.storybook/styles.css'

function setup(position = { x: 10, y: 20 }) {
  const onClose = vi.fn()
  render(
    <>
      <button type="button">Outside</button>
      <Popover position={position} label="Picker" onClose={onClose}>
        <div style={{ width: 200, height: 300 }}>
          <button type="button">Inside</button>
        </div>
      </Popover>
    </>,
  )
  return onClose
}

test('a popover opened at the bottom right corner stays on the screen', async () => {
  setup({ x: window.innerWidth - 5, y: window.innerHeight - 5 })

  await waitFor(
    () => {
      const box = screen.getByRole('dialog').getBoundingClientRect()
      expect(box.width).toBeGreaterThan(0)
      expect(box.right).toBeLessThanOrEqual(window.innerWidth)
      expect(box.bottom).toBeLessThanOrEqual(window.innerHeight)
    },
    { interval: 1 },
  )
})

test('Escape closes it', () => {
  const onClose = setup()

  fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })

  expect(onClose).toHaveBeenCalledOnce()
})

test('a press inside keeps it open and a press outside closes it', async () => {
  const onClose = setup()
  await waitFor(
    () =>
      expect(screen.getByRole('dialog').contains(document.activeElement)).toBe(
        true,
      ),
    { interval: 1 },
  )
  const press = (target: HTMLElement) => {
    fireEvent.pointerDown(target)
    fireEvent.mouseDown(target)
    fireEvent.pointerUp(target)
    fireEvent.mouseUp(target)
    fireEvent.click(target)
  }

  press(screen.getByText('Inside'))
  expect(onClose).not.toHaveBeenCalled()

  press(screen.getByText('Outside'))
  expect(onClose).toHaveBeenCalled()
})
