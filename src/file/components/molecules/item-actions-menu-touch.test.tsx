import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { ItemActionsMenu } from '@memomori-app/shade/file/components/molecules/item-actions-menu'
import { RowSheetProvider } from '@memomori-app/shade/file/components/organisms/row-sheet-provider'

let touch = false

vi.mock('@memomori-app/shade/core/hooks/use-is-compact', () => ({
  useIsCompact: () => false,
  useIsTouchDevice: () => touch,
}))

function openMenu() {
  const onSelect = vi.fn()
  render(
    <ItemActionsMenu
      actions={[{ key: 'star', label: 'Star', onClick: () => {} }]}
      className="row"
      selectable
      selecting={false}
      onSelect={onSelect}
      onOpen={() => {}}
    >
      <span>row content</span>
    </ItemActionsMenu>,
    {
      wrapper: ({ children }) => (
        <RowSheetProvider scope="/">{children}</RowSheetProvider>
      ),
    },
  )
  fireEvent.contextMenu(screen.getByText('row content'))
  return onSelect
}

test('a wide touch screen, which never shows the hover checkbox, selects from the menu', async () => {
  touch = true
  const onSelect = openMenu()
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Select' }))

  expect(onSelect).toHaveBeenCalledOnce()
})

test('the menu leaves Select out with a mouse', async () => {
  touch = false
  openMenu()
  await screen.findByRole('menuitem', { name: 'Star' })
  expect(screen.queryByRole('menuitem', { name: 'Select' })).toBeNull()
})
