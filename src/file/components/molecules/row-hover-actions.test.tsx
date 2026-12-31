import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { Pencil, Trash2 } from 'lucide-react'
import { RowHoverActions } from '@memomori-app/shade/file/components/molecules/row-hover-actions'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'

const rename: MenuAction = {
  key: 'edit',
  label: 'Rename',
  icon: <Pencil size={16} />,
  onClick: () => {},
}

function remove(overrides: Partial<MenuAction> = {}): MenuAction {
  return {
    key: 'delete',
    label: 'Delete',
    icon: <Trash2 size={16} />,
    onClick: () => {},
    ...overrides,
  }
}

describe('RowHoverActions', () => {
  test('leaves rename to the pencil beside the name', () => {
    render(<RowHoverActions actions={[rename, remove()]} />)

    expect(screen.queryByRole('button', { name: 'Rename' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Delete' })).toBeDefined()
  })

  test('renders nothing when rename was the only action', () => {
    const { container } = render(<RowHoverActions actions={[rename]} />)

    expect(container.innerHTML).toBe('')
  })

  test('a click on an action never reaches the row', () => {
    const onClick = vi.fn()
    const onRowClick = vi.fn()
    render(
      <div onClick={onRowClick}>
        <RowHoverActions actions={[remove({ onClick })]} />
      </div>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))

    expect(onClick).toHaveBeenCalledTimes(1)
    expect(onRowClick).not.toHaveBeenCalled()
  })

  test('an action with a done label says that it worked', async () => {
    const copy = remove({
      label: 'Copy link',
      doneLabel: 'Link copied',
      onClick: async () => true,
    })
    render(<RowHoverActions actions={[copy]} />)

    fireEvent.click(screen.getByRole('button', { name: 'Copy link' }))

    await waitFor(() =>
      expect(screen.getByRole('status').textContent).toBe('Link copied'),
    )
  })

  test('a disabled action is inert', () => {
    const onClick = vi.fn()
    render(<RowHoverActions actions={[remove({ onClick, disabled: true })]} />)

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))

    expect(onClick).not.toHaveBeenCalled()
  })
})
