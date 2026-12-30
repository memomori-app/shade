import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { MenubarTitle } from '@memomori-app/shade/file/components/molecules/menubar-title'

describe('MenubarTitle menu', () => {
  test('the name opens the file actions', async () => {
    const onClick = vi.fn()
    render(
      <MenubarTitle
        fileName="house/notes.md"
        menu={[{ key: 'share', label: 'Share', icon: null, onClick }]}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /notes\.md.*actions/ }))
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

describe('MenubarTitle renaming', () => {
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
