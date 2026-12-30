import { createEvent, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { MenubarTitle } from '@memomori-app/shade/file/components/molecules/menubar-title'
import { clickWithoutNavigation } from '@memomori-app/shade/core/test-fixtures/click-without-navigation'

describe('MenubarTitle as a link', () => {
  test('a plain click is handed to the router', () => {
    const onOpen = vi.fn()
    render(
      <MenubarTitle
        fileName="notes.md"
        href="/files/notes.md"
        onOpen={onOpen}
      />,
    )

    const link = screen.getByTitle('Open file')
    const click = createEvent.click(link)
    fireEvent(link, click)

    expect(click.defaultPrevented).toBe(true)
    expect(onOpen).toHaveBeenCalledTimes(1)
  })

  test('a modified click is left to the browser', () => {
    const onOpen = vi.fn()
    render(
      <MenubarTitle
        fileName="notes.md"
        href="/files/notes.md"
        onOpen={onOpen}
      />,
    )

    const link = screen.getByTitle('Open file')
    const click = clickWithoutNavigation(link, { ctrlKey: true })

    expect(click.defaultPrevented).toBe(false)
    expect(onOpen).not.toHaveBeenCalled()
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
