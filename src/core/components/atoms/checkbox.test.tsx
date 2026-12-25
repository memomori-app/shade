import { expect, test, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Checkbox } from '@memomori-app/shade/core/components/atoms/checkbox'

test('a checkbox without visible text can still be named', () => {
  render(
    <Checkbox
      aria-label="Select all"
      checked={false}
      onCheckedChange={() => {}}
    />,
  )
  expect(screen.getByRole('checkbox', { name: 'Select all' })).toBeTruthy()
})

test('a disabled checkbox ignores a click', () => {
  const onCheckedChange = vi.fn()
  render(
    <Checkbox
      disabled
      label="Read"
      checked={false}
      onCheckedChange={onCheckedChange}
    />,
  )
  fireEvent.click(screen.getByRole('checkbox', { name: 'Read' }))
  expect(onCheckedChange).not.toHaveBeenCalled()
})
