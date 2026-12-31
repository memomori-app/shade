import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeAll, describe, expect, test, vi } from 'vitest'
import { loadSheet } from '@memomori-app/shade/core/components/atoms/sheet'
import { Trash2 } from 'lucide-react'
import { ItemActionsMenu } from '@memomori-app/shade/file/components/molecules/item-actions-menu'
import { RowSheetProvider } from '@memomori-app/shade/file/components/organisms/row-sheet-provider'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'

beforeAll(async () => {
  await loadSheet()
})

vi.mock('@memomori-app/shade/core/hooks/use-is-compact', () => ({
  useIsCompact: () => true,
  useIsTouchDevice: () => true,
}))

function Row({
  actions,
  onOpen = () => {},
  selecting = false,
  onSelect = () => {},
  selectable = false,
}: {
  selectable?: boolean
  actions: MenuAction[]
  onOpen?: () => void
  selecting?: boolean
  onSelect?: () => void
}) {
  return (
    <ItemActionsMenu
      actions={actions}
      className="row"
      selectable={selectable}
      selecting={selecting}
      onSelect={onSelect}
      onOpen={onOpen}
    >
      <span>row content</span>
    </ItemActionsMenu>
  )
}

function deleteAction(onClick: () => void): MenuAction {
  return {
    key: 'delete',
    label: 'Delete',
    icon: <Trash2 size={16} />,
    onClick,
    danger: true,
  }
}

describe('ItemActionsMenu action sheet', () => {
  test('runs the tapped action and closes the sheet', () => {
    const onClick = vi.fn()
    render(
      <RowSheetProvider scope="/">
        <Row actions={[deleteAction(onClick)]} />
      </RowSheetProvider>,
    )

    fireEvent.contextMenu(screen.getByText('row content'))
    fireEvent.click(screen.getByRole('button', { name: /Delete/ }))

    expect(onClick).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('button', { name: /Delete/ })).toBeNull()
  })

  test('runs the handler the row has now, not the one captured when it opened', () => {
    const stale = vi.fn()
    const fresh = vi.fn()

    function Harness({ onDelete }: { onDelete: () => void }) {
      return (
        <RowSheetProvider scope="/">
          <Row actions={[deleteAction(onDelete)]} />
        </RowSheetProvider>
      )
    }
    const { rerender } = render(<Harness onDelete={stale} />)

    fireEvent.contextMenu(screen.getByText('row content'))

    rerender(<Harness onDelete={fresh} />)
    fireEvent.click(screen.getByRole('button', { name: /Delete/ }))

    expect(stale).not.toHaveBeenCalled()
    expect(fresh).toHaveBeenCalledTimes(1)
  })

  test('holding a row opens its sheet, where Select starts a selection', () => {
    vi.useFakeTimers()
    const onSelect = vi.fn()
    const onOpen = vi.fn()
    render(
      <RowSheetProvider scope="/">
        <Row
          selectable
          actions={[deleteAction(() => {})]}
          onSelect={onSelect}
          onOpen={onOpen}
        />
      </RowSheetProvider>,
    )
    const row = screen.getByText('row content')

    fireEvent.pointerDown(row, { pointerType: 'touch' })
    act(() => void vi.advanceTimersByTime(600))
    vi.useRealTimers()
    fireEvent.pointerUp(row, { pointerType: 'touch' })
    fireEvent.click(row)
    expect(onOpen).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Select' }))
    expect(onSelect).toHaveBeenCalledTimes(1)
  })

  test('holding a row while selecting toggles it and opens nothing', () => {
    vi.useFakeTimers()
    const onSelect = vi.fn()
    render(
      <RowSheetProvider scope="/">
        <Row
          selectable
          selecting
          actions={[deleteAction(() => {})]}
          onSelect={onSelect}
        />
      </RowSheetProvider>,
    )

    fireEvent.pointerDown(screen.getByText('row content'), {
      pointerType: 'touch',
    })
    act(() => void vi.advanceTimersByTime(600))
    vi.useRealTimers()

    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('button', { name: /Delete/ })).toBeNull()
  })

  test('has no button for an entry without actions', () => {
    render(
      <RowSheetProvider scope="/">
        <Row actions={[]} />
      </RowSheetProvider>,
    )

    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByText('row content')).toBeDefined()
  })
})

describe('ItemActionsMenu row keys', () => {
  function focusedRow({
    actions = [],
    selecting = false,
    onSelect = () => {},
    onOpen = () => {},
  }: {
    actions?: MenuAction[]
    selecting?: boolean
    onSelect?: (shiftKey: boolean) => void
    onOpen?: () => void
  }) {
    const { container } = render(
      <RowSheetProvider scope="/">
        <ItemActionsMenu
          actions={actions}
          className="row"
          tabIndex={0}
          selecting={selecting}
          onSelect={onSelect}
          onOpen={onOpen}
        >
          <span>row content</span>
        </ItemActionsMenu>
      </RowSheetProvider>,
    )
    return container.querySelector<HTMLElement>('[data-row-body]')!
  }

  function action(key: string, onClick: () => void): MenuAction {
    return { key, label: key, icon: null, onClick }
  }

  test('F2, M and Delete run the row’s rename, move and delete actions', () => {
    const rename = vi.fn()
    const move = vi.fn()
    const remove = vi.fn()
    const row = focusedRow({
      actions: [
        action('edit', rename),
        action('move', move),
        action('delete', remove),
      ],
    })

    fireEvent.keyDown(row, { key: 'F2' })
    fireEvent.keyDown(row, { key: 'm' })
    fireEvent.keyDown(row, { key: 'Delete' })

    expect(rename).toHaveBeenCalledTimes(1)
    expect(move).toHaveBeenCalledTimes(1)
    expect(remove).toHaveBeenCalledTimes(1)
  })

  test('Delete on a row leaves a live selection to the selection toolbar', () => {
    const remove = vi.fn()
    const row = focusedRow({
      actions: [action('delete', remove)],
      selecting: true,
    })

    fireEvent.keyDown(row, { key: 'Delete' })

    expect(remove).not.toHaveBeenCalled()
  })

  test('x toggles the row and Enter opens it', () => {
    const onSelect = vi.fn()
    const onOpen = vi.fn()
    const row = focusedRow({ onSelect, onOpen })

    fireEvent.keyDown(row, { key: 'x' })
    fireEvent.keyDown(row, { key: 'Enter' })

    expect(onSelect).toHaveBeenCalledWith(false)
    expect(onOpen).toHaveBeenCalledTimes(1)
  })
})
