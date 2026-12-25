import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { Select } from '@memomori-app/shade/core/components/atoms/select'
import { chooseOption } from '@memomori-app/shade/core/test-fixtures/select'

const options = [
  { value: 'system', label: 'System' },
  { value: 'dark', label: 'Dark' },
]

test('a select shows the chosen label and reports the picked value', async () => {
  const onValueChange = vi.fn()
  render(
    <>
      <label htmlFor="theme">Theme</label>
      <Select
        id="theme"
        value="system"
        options={options}
        onValueChange={onValueChange}
      />
    </>,
  )

  const trigger = screen.getByLabelText('Theme')
  expect(trigger.textContent).toBe('System')

  await chooseOption(trigger, 'Dark')

  expect(onValueChange).toHaveBeenCalledWith('dark')
})

test('a click on an option only picks it when the press started on that option', async () => {
  const onValueChange = vi.fn()
  render(
    <Select
      aria-label="Theme"
      value="system"
      options={options}
      onValueChange={onValueChange}
    />,
  )

  fireEvent.click(screen.getByRole('combobox', { name: 'Theme' }))
  const dark = await screen.findByRole('option', { name: 'Dark' })
  fireEvent.click(dark, { detail: 1 })

  expect(onValueChange).not.toHaveBeenCalled()
})
