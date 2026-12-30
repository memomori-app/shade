import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { Trash2 } from 'lucide-react'
import { SelectionToolbar } from '@memomori-app/shade/file/components/molecules/selection-toolbar'
import type { SelectionAction } from '@memomori-app/shade/file/state/domain/list-entry'

function action(overrides: Partial<SelectionAction> = {}): SelectionAction {
  return {
    key: 'delete',
    label: 'Delete',
    icon: <Trash2 size={16} />,
    onClick: () => {},
    ...overrides,
  }
}

describe('SelectionToolbar', () => {
  test('reports how many entries are selected', () => {
    render(<SelectionToolbar count={3} onClear={() => {}} actions={[]} />)
    expect(screen.getByText('3 selected')).toBeDefined()
  })

  test('clears the selection', () => {
    const onClear = vi.fn()
    render(<SelectionToolbar count={2} onClear={onClear} actions={[]} />)

    fireEvent.click(screen.getByRole('button', { name: 'Clear selection' }))
    expect(onClear).toHaveBeenCalledTimes(1)
  })

  test('Escape clears the selection', () => {
    const onClear = vi.fn()
    render(<SelectionToolbar count={2} onClear={onClear} actions={[]} />)

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClear).toHaveBeenCalledTimes(1)
  })

  test('runs a batch action', () => {
    const onClick = vi.fn()
    render(
      <SelectionToolbar
        count={2}
        onClear={() => {}}
        actions={[action({ onClick })]}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  test('disables an action while it is pending', () => {
    const onClick = vi.fn()
    render(
      <SelectionToolbar
        count={1}
        onClear={() => {}}
        actions={[action({ onClick, pending: true })]}
      />,
    )

    expect(
      screen.getByRole('button', { name: 'Delete' }).getAttribute('disabled'),
    ).not.toBeNull()
  })

  test('the Delete key runs the delete action', () => {
    const onClick = vi.fn()
    render(
      <SelectionToolbar
        count={2}
        onClear={() => {}}
        actions={[action({ onClick })]}
      />,
    )

    fireEvent.keyDown(document, { key: 'Delete' })
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  test('the Delete key does nothing without a delete action', () => {
    const onClick = vi.fn()
    render(
      <SelectionToolbar
        count={2}
        onClear={() => {}}
        actions={[action({ key: 'archive', label: 'Archive', onClick })]}
      />,
    )

    fireEvent.keyDown(document, { key: 'Delete' })
    expect(onClick).not.toHaveBeenCalled()
  })

  test('the Delete key is ignored while the action is pending', () => {
    const onClick = vi.fn()
    render(
      <SelectionToolbar
        count={2}
        onClear={() => {}}
        actions={[action({ onClick, pending: true })]}
      />,
    )

    fireEvent.keyDown(document, { key: 'Delete' })
    expect(onClick).not.toHaveBeenCalled()
  })

  test('the Delete key is ignored while renaming in a field', () => {
    const onClick = vi.fn()
    render(
      <>
        <input aria-label="rename" />
        <SelectionToolbar
          count={2}
          onClear={() => {}}
          actions={[action({ onClick })]}
        />
      </>,
    )

    fireEvent.keyDown(screen.getByLabelText('rename'), { key: 'Delete' })
    expect(onClick).not.toHaveBeenCalled()
  })

  test('the Delete key stops once the selection unmounts the toolbar', () => {
    const onClick = vi.fn()
    const { unmount } = render(
      <SelectionToolbar
        count={2}
        onClear={() => {}}
        actions={[action({ onClick })]}
      />,
    )

    unmount()
    fireEvent.keyDown(document, { key: 'Delete' })
    expect(onClick).not.toHaveBeenCalled()
  })
})

describe('SelectionToolbar destructive actions', () => {
  test('a dangerous action keeps its label at every width, a plain one shrinks to an icon', () => {
    render(
      <SelectionToolbar
        count={2}
        onClear={() => {}}
        actions={[
          action({ key: 'nuke', label: 'Delete forever', danger: true }),
          action({ key: 'download', label: 'Download' }),
        ]}
      />,
    )

    const nuke = screen.getByRole('button', { name: 'Delete forever' })
    expect(nuke.className).toContain('bg-danger-solid')
    expect(
      within(nuke).queryByText('Delete forever', { selector: 'span' }),
    ).toBeNull()
    const download = screen.getByRole('button', { name: 'Download' })
    expect(download.className).not.toContain('bg-danger-solid')
  })
})

test('a disabled bulk move cannot run', () => {
  const onClick = vi.fn()
  render(
    <SelectionToolbar
      count={2}
      onClear={() => {}}
      actions={[
        action({ key: 'move', label: 'Move', disabled: true, onClick }),
      ]}
    />,
  )
  const move = screen.getByRole('button', { name: 'Move' }) as HTMLButtonElement
  expect(move.disabled).toBe(true)
  fireEvent.click(move)
  expect(onClick).not.toHaveBeenCalled()
})
