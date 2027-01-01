import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { RenameInput } from '@memomori-app/shade/file/components/molecules/rename-input'

function setup(props: Partial<Parameters<typeof RenameInput>[0]> = {}) {
  const onSubmit = vi.fn()
  const onCancel = vi.fn()
  render(
    <RenameInput
      name="notes.md"
      keepExtension
      onSubmit={onSubmit}
      onCancel={onCancel}
      {...props}
    />,
  )
  return { onSubmit, onCancel, input: screen.getByRole('textbox') }
}

describe('RenameInput', () => {
  test('edits only the stem and puts the extension back on submit', () => {
    const { onSubmit, input } = setup({ name: 'notes.excalidraw' })
    expect(screen.getByDisplayValue('notes')).toBeDefined()
    expect(screen.getByText('.excalidraw')).toBeDefined()

    fireEvent.change(input, { target: { value: 'todo' } })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onSubmit).toHaveBeenCalledWith('todo.excalidraw')
  })

  test('a name typed with its extension does not get it twice', () => {
    const { onSubmit, input } = setup()

    fireEvent.change(input, { target: { value: 'todo.md' } })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onSubmit).toHaveBeenCalledWith('todo.md')
  })

  test('trims surrounding whitespace', () => {
    const { onSubmit, input } = setup()

    fireEvent.change(input, { target: { value: '  todo  ' } })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onSubmit).toHaveBeenCalledWith('todo.md')
  })

  test('treats an unchanged name as a cancel', () => {
    const { onSubmit, onCancel, input } = setup()

    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onSubmit).not.toHaveBeenCalled()
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  test('an unchanged name that ends in its extension twice is a cancel', () => {
    const { onSubmit, input } = setup({ name: 'todo.md.md' })

    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onSubmit).not.toHaveBeenCalled()
  })

  test('treats a blank name as a cancel', () => {
    const { onSubmit, onCancel, input } = setup()

    fireEvent.change(input, { target: { value: '   ' } })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onSubmit).not.toHaveBeenCalled()
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  test('edits a nested path by its basename only', () => {
    const { onSubmit, input } = setup({ name: 'work/notes.md' })

    expect(screen.getByDisplayValue('notes')).toBeDefined()
    fireEvent.change(input, { target: { value: 'todo' } })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onSubmit).toHaveBeenCalledWith('todo.md')
  })

  test('without keepExtension the whole name is editable', () => {
    const { onSubmit, input } = setup({ name: 'my.docs', keepExtension: false })

    expect(screen.getByDisplayValue('my.docs')).toBeDefined()
    fireEvent.change(input, { target: { value: 'archive.2024' } })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onSubmit).toHaveBeenCalledWith('archive.2024')
  })

  test('does not let a row click through while editing', () => {
    const onRowClick = vi.fn()
    render(
      <div onClick={onRowClick}>
        <RenameInput
          name="a.md"
          keepExtension
          onSubmit={() => {}}
          onCancel={() => {}}
        />
      </div>,
    )

    fireEvent.click(screen.getByRole('textbox'))
    expect(onRowClick).not.toHaveBeenCalled()
  })

  test('selectStem edits the whole name and selects it up to the extension', async () => {
    const { onSubmit, input } = setup({
      keepExtension: false,
      selectStem: true,
    })
    const field = input as HTMLInputElement

    await waitFor(() => expect(field.selectionEnd).toBe('notes'.length))
    fireEvent.change(field, { target: { value: 'todo.txt' } })
    fireEvent.keyDown(field, { key: 'Enter' })

    expect(onSubmit).toHaveBeenCalledWith('todo.txt')
  })
})
