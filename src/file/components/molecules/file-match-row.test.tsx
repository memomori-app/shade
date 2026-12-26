import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { FileMatchRow } from '@memomori-app/shade/file/components/molecules/file-match-row'

function renderRow(lines: number[], onActivate = () => {}) {
  render(
    <FileMatchRow
      path="docs/notes.md"
      query="todo"
      matches={lines.map((lineNumber) => ({ lineNumber, line: 'todo item' }))}
      active={false}
      onActivate={onActivate}
      onOpen={() => {}}
    />,
  )
}

test('quotes at most five matching lines', () => {
  renderRow([3, 7, 9, 12, 20, 31])

  for (const shown of ['3', '7', '9', '12', '20'])
    expect(screen.getByText(shown)).toBeDefined()
  expect(screen.queryByText('31')).toBeNull()
})

test('becomes the active row when the pointer moves or it gets focus, not when it scrolls under the pointer', () => {
  const onActivate = vi.fn()
  renderRow([], onActivate)

  const row = screen.getByRole('button')
  fireEvent.mouseEnter(row)
  expect(onActivate).not.toHaveBeenCalled()
  fireEvent.mouseMove(row)
  fireEvent.focus(row)

  expect(onActivate).toHaveBeenCalledTimes(2)
})
