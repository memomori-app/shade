import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { Select } from '@memomori-app/shade/core/components/atoms/select'
import { TextField } from '@memomori-app/shade/core/components/atoms/text-field'
import { Field } from '@memomori-app/shade/core/components/molecules/field'

function description(element: HTMLElement) {
  return (element.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .map((id) => document.getElementById(id)?.textContent)
    .join('')
}

test('a field names and describes its input, and an error takes over from the hint', () => {
  const field = (error?: string) => (
    <Field label="Address" hint="Letters and digits" error={error}>
      <TextField />
    </Field>
  )
  const { rerender } = render(field())
  const input = screen.getByRole('textbox', { name: 'Address' })

  expect(description(input)).toBe('Letters and digits')
  expect(input.getAttribute('aria-invalid')).not.toBe('true')

  rerender(field('That name is taken'))

  expect(input.getAttribute('aria-invalid')).toBe('true')
  expect(description(input)).toBe('That name is taken')
  expect(screen.getByRole('alert').textContent).toBe('That name is taken')
})

test('a field names a select too', () => {
  render(
    <Field label="Expires">
      <Select
        value="never"
        options={[{ value: 'never', label: 'Never' }]}
        onValueChange={() => {}}
      />
    </Field>,
  )

  expect(screen.getByRole('combobox', { name: 'Expires' })).toBeTruthy()
})
