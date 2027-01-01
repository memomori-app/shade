import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { beforeEach, expect, onTestFinished, test, vi } from 'vitest'
import { Trash2 } from 'lucide-react'
import { NameDialog } from '@memomori-app/shade/core/components/molecules/name-dialog'
import { ActionMenu } from '@memomori-app/shade/core/components/molecules/action-menu'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'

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

test('the menu names what it acts on only on a phone, where the page does not', async () => {
  const { unmount } = renderMenu([action()], { title: 'garden.md' })
  fireEvent.click(screen.getByRole('button', { name: 'More' }))
  await screen.findByRole('menuitem', { name: 'Delete' })
  expect(screen.queryByText('garden.md')).toBeNull()
  unmount()

  compact = true
  renderMenu([action()], { title: 'garden.md' })
  fireEvent.click(screen.getByRole('button', { name: 'More' }))
  expect(await screen.findByText('garden.md')).toBeTruthy()
})

test('a disabled item does not run', () => {
  const onClick = vi.fn()
  renderMenu([action({ onClick, disabled: true })])

  fireEvent.click(screen.getByRole('button', { name: 'More' }))
  fireEvent.click(screen.getByRole('menuitem', { name: 'Delete' }))

  expect(onClick).not.toHaveBeenCalled()
})

test('an action with a done label says it worked, then closes the menu', async () => {
  renderMenu([
    action({
      label: 'Copy link',
      doneLabel: 'Link copied',
      onClick: async () => true,
    }),
  ])
  fireEvent.click(screen.getByRole('button', { name: 'More' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Copy link' }))

  await screen.findByRole('menuitem', { name: /Link copied/ })
  await waitFor(() => expect(screen.queryByRole('menuitem')).toBeNull(), {
    timeout: 3000,
  })
})

test('an action that failed closes the menu without saying it worked', async () => {
  renderMenu([
    action({
      label: 'Copy link',
      doneLabel: 'Link copied',
      onClick: async () => false,
    }),
  ])
  fireEvent.click(screen.getByRole('button', { name: 'More' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Copy link' }))

  await waitFor(() => expect(screen.queryByRole('menuitem')).toBeNull())
  expect(screen.queryByText('Link copied')).toBeNull()
})

test('an action that throws closes the menu, so it can run again', async () => {
  const onClick = vi.fn(async () => {
    throw new Error('Denied')
  })
  const stray = vi.fn((event: PromiseRejectionEvent) => event.preventDefault())
  window.addEventListener('unhandledrejection', stray)
  onTestFinished(() => window.removeEventListener('unhandledrejection', stray))
  renderMenu([action({ label: 'Copy link', doneLabel: 'Copied', onClick })])
  fireEvent.click(screen.getByRole('button', { name: 'More' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Copy link' }))

  await waitFor(() => expect(screen.queryByRole('menuitem')).toBeNull())
  await waitFor(() => expect(stray).toHaveBeenCalled())
})

test('a dialog that an action opens keeps the focus in its field', async () => {
  function MenuWithDialog() {
    const [open, setOpen] = useState(false)
    return (
      <>
        <ActionMenu
          actions={[action({ label: 'New', onClick: () => setOpen(true) })]}
          trigger={<button type="button" />}
          triggerContent="More"
        />
        <NameDialog
          open={open}
          title="New folder"
          onSubmit={() => {}}
          onClose={() => setOpen(false)}
        />
      </>
    )
  }
  render(<MenuWithDialog />)

  fireEvent.click(screen.getByRole('button', { name: 'More' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'New' }))
  const field = await screen.findByRole('textbox')
  await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
  await new Promise(requestAnimationFrame)

  expect(document.activeElement).toBe(field)
})
