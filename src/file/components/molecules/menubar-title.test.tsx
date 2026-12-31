import { useState } from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { MenubarTitle } from '@memomori-app/shade/file/components/molecules/menubar-title'

describe('MenubarTitle menu', () => {
  test('the gear after the name opens the file actions', async () => {
    const onClick = vi.fn()
    render(
      <MenubarTitle
        fileName="house/notes.md"
        menu={[{ key: 'share', label: 'Share', icon: null, onClick }]}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'File actions' }))
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Share' }))

    expect(onClick).toHaveBeenCalledTimes(1)
  })

  test('without actions the name is plain text', () => {
    render(<MenubarTitle fileName="notes.md" />)

    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByText('notes.md').getAttribute('aria-current')).toBe(
      'page',
    )
  })
})

function RenamedBesideText() {
  const [editing, setEditing] = useState(false)
  return (
    <>
      <textarea aria-label="Note" />
      <MenubarTitle
        fileName="notes.md"
        menu={[
          {
            key: 'rename',
            label: 'Rename',
            icon: null,
            onClick: () => setEditing(true),
          },
        ]}
        editing={editing}
        onSubmitRename={() => setEditing(false)}
        onCancelRename={() => setEditing(false)}
      />
    </>
  )
}

describe('MenubarTitle renaming', () => {
  test('the note that had the cursor does not take it back from the name being edited', async () => {
    render(<RenamedBesideText />)
    screen.getByRole('textbox', { name: 'Note' }).focus()

    fireEvent.click(screen.getByRole('button', { name: 'File actions' }))
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Rename' }))
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await new Promise((resolve) => requestAnimationFrame(resolve))

    expect(document.activeElement).toBe(screen.getByDisplayValue('notes'))
  })

  test('editing without both rename handlers falls back to the static title', () => {
    render(
      <MenubarTitle fileName="notes.md" editing onSubmitRename={() => {}} />,
    )

    expect(screen.queryByRole('textbox')).toBeNull()
    expect(screen.getByText('notes.md')).toBeDefined()
  })

  test('an empty name reads Untitled in both forms', () => {
    const { rerender } = render(<MenubarTitle fileName="" />)
    expect(screen.getByText('Untitled')).toBeDefined()

    rerender(
      <MenubarTitle
        fileName=""
        editing
        onSubmitRename={() => {}}
        onCancelRename={() => {}}
      />,
    )
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe(
      'Untitled',
    )
  })
})
