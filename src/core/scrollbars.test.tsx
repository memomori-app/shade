import { expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import { userEvent } from 'vitest/browser'
import '../../.storybook/styles.css'

test('scrollers draw a thin bar with a hidden thumb, and a utility still overrides it', () => {
  render(
    <>
      <div data-testid="pane" className="h-10 overflow-y-auto">
        <div className="h-40" />
      </div>
      <div
        data-testid="strip"
        className="overflow-x-auto [scrollbar-width:none]"
      />
    </>,
  )

  const pane = getComputedStyle(screen.getByTestId('pane'))
  expect(pane.scrollbarWidth).toBe('thin')
  expect(pane.scrollbarColor).toBe('rgba(0, 0, 0, 0) rgba(0, 0, 0, 0)')
  expect(getComputedStyle(screen.getByTestId('strip')).scrollbarWidth).toBe(
    'none',
  )
})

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
