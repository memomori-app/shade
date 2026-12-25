import { expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import { SegmentedControl } from '@memomori-app/shade/core/components/atoms/segmented-control'
import '../../../../.storybook/styles.css'

test('focusing an option below the fold scrolls only the nearest scroller', () => {
  render(
    <div
      data-testid="shell"
      style={{ position: 'relative', overflow: 'hidden', height: 200 }}
    >
      <div data-testid="scroller" style={{ height: '100%', overflowY: 'auto' }}>
        <div style={{ height: 1000 }} />
        <SegmentedControl
          value="left"
          options={[
            { value: 'left', label: 'Left' },
            { value: 'right', label: 'Right' },
          ]}
          onValueChange={() => {}}
        />
      </div>
    </div>,
  )

  screen.getByRole('radio', { name: 'Right' }).focus()

  const shell = screen.getByTestId('shell')
  expect(shell.scrollHeight).toBe(shell.clientHeight)
  expect(shell.scrollTop).toBe(0)
  expect(screen.getByTestId('scroller').scrollTop).toBeGreaterThan(0)
})
