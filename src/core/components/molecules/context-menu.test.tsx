import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { ContextMenu } from '@memomori-app/shade/core/components/molecules/context-menu'

test('a right click on the content opens the actions', () => {
  const onClick = vi.fn()
  render(
    <ContextMenu
      actions={[{ key: 'new', label: 'New directory', icon: null, onClick }]}
    >
      <p>Garden</p>
    </ContextMenu>,
  )

  fireEvent.contextMenu(screen.getByText('Garden'))
  fireEvent.click(screen.getByRole('menuitem', { name: 'New directory' }))

  expect(onClick).toHaveBeenCalledOnce()
})
