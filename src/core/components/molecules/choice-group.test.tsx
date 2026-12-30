import { useState } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import '../../../../.storybook/styles.css'
import { ChoiceGroup } from '@memomori-app/shade/core/components/molecules/choice-group'

const options = [
  { value: 7, label: '1 week' },
  { value: 365, label: '1 year' },
]

function Choices() {
  const [days, setDays] = useState(7)
  return (
    <ChoiceGroup
      label="Delete after"
      value={days}
      options={options}
      onValueChange={setDays}
    />
  )
}

test('picking a choice clears the one before', () => {
  render(<Choices />)
  const week = screen.getByRole<HTMLInputElement>('radio', { name: '1 week' })
  const year = screen.getByRole<HTMLInputElement>('radio', { name: '1 year' })
  expect(week.checked).toBe(true)

  fireEvent.click(year)

  expect(year.checked).toBe(true)
  expect(week.checked).toBe(false)
})

test('focusing a choice below the fold scrolls only the nearest scroller', () => {
  render(
    <div
      data-testid="shell"
      style={{ position: 'relative', overflow: 'hidden', height: 200 }}
    >
      <div data-testid="scroller" style={{ height: '100%', overflowY: 'auto' }}>
        <div style={{ height: 1000 }} />
        <Choices />
      </div>
    </div>,
  )

  screen.getByRole('radio', { name: '1 year' }).focus()

  const shell = screen.getByTestId('shell')
  expect(shell.scrollHeight).toBe(shell.clientHeight)
  expect(shell.scrollTop).toBe(0)
  expect(screen.getByTestId('scroller').scrollTop).toBeGreaterThan(0)
})
