import { expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import { userEvent } from 'vitest/browser'
import '../../.storybook/styles.css'

test('a hovered thumb ignores the text color, since Chrome 123 hangs transitioning a currentColor mix', async () => {
  render(
    <>
      <div data-testid="red" className="h-10" style={{ color: 'red' }} />
      <div data-testid="blue" className="h-10" style={{ color: 'blue' }} />
    </>,
  )

  const red = screen.getByTestId('red')
  await userEvent.hover(red)
  const onRed = getComputedStyle(red).scrollbarColor
  const blue = screen.getByTestId('blue')
  await userEvent.hover(blue)

  expect(onRed).not.toBe('rgba(0, 0, 0, 0) rgba(0, 0, 0, 0)')
  expect(getComputedStyle(blue).scrollbarColor).toBe(onRed)
})
