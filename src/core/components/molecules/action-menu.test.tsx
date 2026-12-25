import { cloneElement } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeAll, beforeEach, describe, expect, test, vi } from 'vitest'
import { loadSheet } from '@memomori-app/shade/core/components/atoms/sheet'
import { Trash2 } from 'lucide-react'
import { ActionMenu } from '@memomori-app/shade/core/components/molecules/action-menu'
import {
  controlAnimations,
  waitUntilClosed,
} from '@memomori-app/shade/core/test-fixtures/animations'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'

beforeAll(async () => {
  await loadSheet()
})

let compact = false
vi.mock('@memomori-app/shade/core/hooks/use-is-compact', () => ({
  useIsCompact: () => compact,
}))

beforeEach(() => {
  compact = false
})

function action(overrides: Partial<MenuAction> = {}): MenuAction {
  return {
    key: 'delete',
    label: 'Delete',
    icon: <Trash2 size={16} />,
    onClick: () => {},
    ...overrides,
  }
}

function renderMenu(
  actions: MenuAction[],
  props: Partial<React.ComponentProps<typeof ActionMenu>> = {},
) {
  return render(
    <ActionMenu
      actions={actions}
      title="Actions"
      trigger={<button type="button" />}
      triggerContent="More"
      {...props}
    />,
  )
}

describe('ActionMenu on compact', () => {
  test('the trigger loses its own onClick and children to the menu', () => {
    compact = true
    const ownClick = vi.fn()
    renderMenu([action()], {
      trigger: (
        <button type="button" onClick={ownClick}>
          own label
        </button>
      ),
    })

    expect(screen.queryByText('own label')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'More' }))

    expect(ownClick).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: /Delete/ })).toBeDefined()
  })

  test('a sheet hidden by a wider window stays closed when it narrows again', () => {
    compact = true
    const menu = (
      <ActionMenu
        actions={[action()]}
        title="Actions"
        trigger={<button type="button" />}
        triggerContent="More"
      />
    )
    const { rerender } = render(menu)
    fireEvent.click(screen.getByRole('button', { name: 'More' }))
    expect(screen.getByRole('dialog')).toBeDefined()

    compact = false
    rerender(cloneElement(menu))
    compact = true
    rerender(cloneElement(menu))

    expect(screen.queryByRole('dialog')).toBeNull()
  })

  test('tapping an item closes the sheet and runs it', async () => {
    compact = true
    const onClick = vi.fn()
    renderMenu([action({ onClick })])
    controlAnimations()

    fireEvent.click(screen.getByRole('button', { name: 'More' }))
    fireEvent.click(screen.getByRole('button', { name: /Delete/ }))

    expect(onClick).toHaveBeenCalledTimes(1)
    await waitUntilClosed(() => screen.queryByRole('dialog'))
  })
})

describe('ActionMenu on desktop', () => {
  test('a disabled item does not run', () => {
    const onClick = vi.fn()
    renderMenu([action({ onClick, disabled: true })])

    fireEvent.click(screen.getByRole('button', { name: 'More' }))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Delete' }))

    expect(onClick).not.toHaveBeenCalled()
  })
})
