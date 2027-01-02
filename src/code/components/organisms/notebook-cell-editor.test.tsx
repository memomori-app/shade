import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { NotebookCellEditor } from '@memomori-app/shade/code/components/organisms/notebook-cell-editor'

test('the keys run the cell, run it and go on, or close it, without typing', () => {
  const onChange = vi.fn()
  const onRun = vi.fn()
  const onClose = vi.fn()
  render(
    <NotebookCellEditor
      source="1 + 1"
      fileName="cell.js"
      label="Code"
      onChange={onChange}
      onRun={onRun}
      onClose={onClose}
    />,
  )
  const editor = screen.getByRole('textbox', { name: 'Code' })

  fireEvent.keyDown(editor, { key: 'Enter', shiftKey: true })
  fireEvent.keyDown(editor, { key: 'Enter', ctrlKey: true })
  fireEvent.keyDown(editor, { key: 'Escape' })

  expect(onRun.mock.calls).toEqual([['next'], ['stay']])
  expect(onClose).toHaveBeenCalledTimes(1)
  expect(onChange).not.toHaveBeenCalled()
})
