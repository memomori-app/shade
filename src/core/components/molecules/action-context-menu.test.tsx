import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { ActionContextMenu } from '@memomori-app/shade/core/components/molecules/action-context-menu'

test('a right click on the content opens the actions', () => {
  const onClick = vi.fn()
  render(
    <ActionContextMenu
      actions={[{ key: 'new', label: 'New directory', icon: null, onClick }]}
    >
      <p>Garden</p>
    </ActionContextMenu>,
  )

  fireEvent.contextMenu(screen.getByText('Garden'))
  fireEvent.click(screen.getByRole('menuitem', { name: 'New directory' }))

  expect(onClick).toHaveBeenCalledOnce()
})
