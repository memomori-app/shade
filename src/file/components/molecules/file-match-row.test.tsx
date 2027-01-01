import '../../../../test-styles.css'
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

test('a long name leaves room to read the folder', () => {
  render(
    <div style={{ width: 330 }}>
      <FileMatchRow
        path="fuji/notes/the-back-of-fuji-from-the-minobu-river.md"
        query=""
        active={false}
        onActivate={() => {}}
        onOpen={() => {}}
      />
    </div>,
  )

  const folder = screen.getByText('fuji/notes')
  expect(folder.clientWidth).toBeGreaterThan(folder.scrollWidth * 0.6)
})
