import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { NotebookCell } from '@memomori-app/shade/code/components/organisms/notebook-cell'

describe('NotebookCell', () => {
  test('a click on the code edits it there, and a click on a link does not', () => {
    const onEdit = vi.fn()
    render(
      <NotebookCell kind="text" onEdit={onEdit}>
        <p>
          Water the <a href="#ferns">ferns</a>
        </p>
      </NotebookCell>,
    )

    fireEvent.click(screen.getByRole('link'))
    expect(onEdit).not.toHaveBeenCalled()

    fireEvent.click(screen.getByText(/Water/), { clientX: 12, clientY: 34 })
    expect(onEdit).toHaveBeenCalledExactlyOnceWith({ x: 12, y: 34 })
  })

  test('a cell that runs or waits offers to stop', () => {
    const onRun = vi.fn()
    const onStop = vi.fn()
    const cell = (state: 'idle' | 'waiting' | 'running') => (
      <NotebookCell kind="code" state={state} onRun={onRun} onStop={onStop}>
        <pre>1 + 1</pre>
      </NotebookCell>
    )
    const { rerender } = render(cell('idle'))
    fireEvent.click(screen.getByRole('button', { name: 'Run this cell' }))
    rerender(cell('waiting'))
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }))
    rerender(cell('running'))
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }))

    expect(onRun).toHaveBeenCalledTimes(1)
    expect(onStop).toHaveBeenCalledTimes(2)
  })

  test('the menu has only the actions it was given', async () => {
    const onChangeKind = vi.fn()
    const { rerender } = render(
      <NotebookCell kind="code" onChangeKind={onChangeKind}>
        <pre>1 + 1</pre>
      </NotebookCell>,
    )
    fireEvent.click(
      screen.getByRole('button', { name: 'Cell actions', hidden: true }),
    )
    expect(await screen.findAllByRole('menuitem')).toHaveLength(1)
    fireEvent.click(screen.getByRole('menuitem', { name: 'Change to text' }))
    expect(onChangeKind).toHaveBeenCalledWith('text')

    rerender(
      <NotebookCell kind="code">
        <pre>1 + 1</pre>
      </NotebookCell>,
    )
    expect(
      screen.queryByRole('button', { name: 'Cell actions', hidden: true }),
    ).toBeNull()
  })
})
