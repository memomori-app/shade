import { act, fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { PositionField } from '@memomori-app/shade/file/components/organisms/reader-toolbar'

function renderField() {
  const onCommit = vi.fn()
  render(
    <PositionField
      label="Page"
      value={3}
      min={1}
      max={99}
      suffix="/ 99"
      onCommit={onCommit}
    />,
  )
  return { onCommit, input: screen.getByRole<HTMLInputElement>('textbox') }
}

test('Escape drops the typed page', () => {
  const { onCommit, input } = renderField()
  input.focus()
  fireEvent.change(input, { target: { value: '90' } })
  fireEvent.keyDown(input, { key: 'Escape' })

  expect(document.activeElement).not.toBe(input)
  expect(onCommit).not.toHaveBeenCalled()
  expect(input.value).toBe('3')
})

test('leaving the field untouched stays where the reader is', () => {
  const { onCommit, input } = renderField()
  act(() => input.focus())
  act(() => input.blur())

  expect(onCommit).not.toHaveBeenCalled()
})

test('leaving the field goes to the typed page, since a phone number pad has no Enter', () => {
  const { onCommit, input } = renderField()
  input.focus()
  fireEvent.change(input, { target: { value: '90' } })
  input.blur()

  expect(onCommit.mock.calls).toEqual([[90]])
})
