import { expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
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
