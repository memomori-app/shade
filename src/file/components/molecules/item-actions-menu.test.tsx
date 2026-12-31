import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { Trash2 } from 'lucide-react'
import { ItemActionsMenu } from '@memomori-app/shade/file/components/molecules/item-actions-menu'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'

let compact = true
let touch = true

beforeEach(() => {
  compact = true
  touch = true
})

vi.mock('@memomori-app/shade/core/hooks/use-is-compact', () => ({
  useIsCompact: () => compact,
  useIsTouchDevice: () => touch,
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

function hold(element: Element) {
  vi.useFakeTimers()
  const touches = [
    new Touch({ identifier: 1, target: element, clientX: 5, clientY: 5 }),
  ]
  fireEvent.pointerDown(element, { pointerType: 'touch' })
  fireEvent.touchStart(element, { touches })
  act(() => void vi.advanceTimersByTime(600))
  vi.useRealTimers()
  fireEvent.pointerUp(element, { pointerType: 'touch' })
  fireEvent.touchEnd(element)
  fireEvent.click(element)
}

describe('ItemActionsMenu on a phone', () => {
  test('holding a row opens its menu, not the file, and Select starts a selection', async () => {
    const onSelect = vi.fn()
    const onOpen = vi.fn()
    render(
      <Row
        selectable
        actions={[deleteAction(() => {})]}
        onSelect={onSelect}
        onOpen={onOpen}
      />,
    )

    hold(screen.getByText('row content'))
    expect(onOpen).not.toHaveBeenCalled()

    fireEvent.click(await screen.findByRole('menuitem', { name: 'Select' }))
    expect(onSelect).toHaveBeenCalledTimes(1)
  })

  test('holding a row while selecting toggles it once and opens nothing', () => {
    const onSelect = vi.fn()
    render(
      <Row
        selectable
        selecting
        actions={[deleteAction(() => {})]}
        onSelect={onSelect}
      />,
    )

    hold(screen.getByText('row content'))

    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('menu')).toBeNull()
  })
})

describe('ItemActionsMenu on a wide screen', () => {
  function openMenu() {
    compact = false
    render(<Row selectable actions={[deleteAction(() => {})]} />)
    fireEvent.contextMenu(screen.getByText('row content'))
    return screen.findByRole('menuitem', { name: 'Delete' })
  }

  test('a touch screen, which never shows the hover checkbox, selects from the menu', async () => {
    await openMenu()
    expect(screen.getByRole('menuitem', { name: 'Select' })).toBeTruthy()
  })

  test('the menu leaves Select out with a mouse', async () => {
    touch = false
    await openMenu()
    expect(screen.queryByRole('menuitem', { name: 'Select' })).toBeNull()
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
      <ItemActionsMenu
        actions={actions}
        className="row"
        tabIndex={0}
        selecting={selecting}
        onSelect={onSelect}
        onOpen={onOpen}
      >
        <span>row content</span>
      </ItemActionsMenu>,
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
