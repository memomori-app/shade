import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { CreateFileDialog } from '@memomori-app/shade/file/components/molecules/create-file-dialog'

function setup(props: Partial<Parameters<typeof CreateFileDialog>[0]> = {}) {
  const onSubmit = vi.fn()
  const onClose = vi.fn()
  const { rerender } = render(
    <CreateFileDialog
      title="New File"
      extension=".md"
      defaultFileName="untitled.md"
      onSubmit={onSubmit}
      onClose={onClose}
      {...props}
    />,
  )
  const input = screen.getByRole('textbox') as HTMLInputElement
  return {
    onSubmit,
    onClose,
    input,
    form: input.closest('form') as HTMLFormElement,
    submit: () => screen.getByRole('button', { name: /Create/ }),
    rerenderWith: (next: Partial<Parameters<typeof CreateFileDialog>[0]>) =>
      rerender(
        <CreateFileDialog
          title="New File"
          extension=".md"
          defaultFileName="untitled.md"
          onSubmit={onSubmit}
          onClose={onClose}
          {...props}
          {...next}
        />,
      ),
  }
}

describe('CreateFileDialog', () => {
  test('edits the stem only and re-appends the extension on submit', () => {
    const { onSubmit, input, submit } = setup()

    expect(input.value).toBe('untitled')
    fireEvent.change(input, { target: { value: 'todo' } })
    fireEvent.click(submit())

    expect(onSubmit).toHaveBeenCalledWith('todo.md')
  })

  test('does not double-append an extension the user typed themselves', () => {
    const { onSubmit, input, submit } = setup()

    fireEvent.change(input, { target: { value: 'todo.md' } })
    fireEvent.click(submit())

    expect(onSubmit).toHaveBeenCalledWith('todo.md')
  })

  test('matches a typed extension case-insensitively and keeps the typed casing', () => {
    const { onSubmit, input, submit } = setup()

    fireEvent.change(input, { target: { value: 'Todo.MD' } })
    fireEvent.click(submit())

    expect(onSubmit).toHaveBeenCalledWith('Todo.MD')
  })

  test('adopts a new default name pushed while the dialog stays open', () => {
    const { rerenderWith } = setup()

    rerenderWith({ defaultFileName: '2026-07-25.md' })

    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe(
      '2026-07-25',
    )
  })
})
