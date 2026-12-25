import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { InlineEdit } from '@memomori-app/shade/core/components/atoms/inline-edit'

describe('InlineEdit', () => {
  test('Enter commits once even though disabling the field fires blur', () => {
    const onCommit = vi.fn()
    const { rerender } = render(
      <InlineEdit
        defaultValue="notes"
        onCommit={onCommit}
        onCancel={() => {}}
      />,
    )
    const input = screen.getByRole('textbox')

    fireEvent.keyDown(input, { key: 'Enter' })
    rerender(
      <InlineEdit
        defaultValue="notes"
        onCommit={onCommit}
        onCancel={() => {}}
        disabled
      />,
    )
    fireEvent.blur(input)

    expect(onCommit).toHaveBeenCalledTimes(1)
    expect(onCommit).toHaveBeenCalledWith('notes')
  })

  test('a field enabled again after its commit failed takes focus, Enter and Escape', () => {
    const onCommit = vi.fn()
    const onCancel = vi.fn()
    const { rerender } = render(
      <InlineEdit onCommit={onCommit} onCancel={onCancel} />,
    )
    const input = screen.getByRole('textbox')

    fireEvent.change(input, { target: { value: 'taken' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    rerender(<InlineEdit onCommit={onCommit} onCancel={onCancel} disabled />)
    rerender(<InlineEdit onCommit={onCommit} onCancel={onCancel} />)

    expect(document.activeElement).toBe(input)
    fireEvent.change(input, { target: { value: 'free' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onCommit).toHaveBeenLastCalledWith('free')

    rerender(<InlineEdit onCommit={onCommit} onCancel={onCancel} disabled />)
    rerender(<InlineEdit onCommit={onCommit} onCancel={onCancel} />)
    fireEvent.keyDown(input, { key: 'Escape' })
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  test('leaving the field abandons the edit rather than committing it', () => {
    const onCommit = vi.fn()
    const onCancel = vi.fn()
    render(<InlineEdit onCommit={onCommit} onCancel={onCancel} />)
    const input = screen.getByRole('textbox')

    fireEvent.change(input, { target: { value: 'renamed' } })
    fireEvent.blur(input)

    expect(onCommit).not.toHaveBeenCalled()
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  test('a blur after the Enter that already committed cancels nothing', () => {
    const onCommit = vi.fn()
    const onCancel = vi.fn()
    render(
      <InlineEdit
        defaultValue="notes"
        onCommit={onCommit}
        onCancel={onCancel}
      />,
    )
    const input = screen.getByRole('textbox')

    fireEvent.keyDown(input, { key: 'Enter' })
    fireEvent.blur(input)

    expect(onCommit).toHaveBeenCalledTimes(1)
    expect(onCancel).not.toHaveBeenCalled()
  })

  test('Escape cancels, and the blur that follows does not commit', () => {
    const onCommit = vi.fn()
    const onCancel = vi.fn()
    render(
      <InlineEdit
        defaultValue="notes"
        onCommit={onCommit}
        onCancel={onCancel}
      />,
    )
    const input = screen.getByRole('textbox')

    fireEvent.keyDown(input, { key: 'Escape' })
    fireEvent.blur(input)

    expect(onCancel).toHaveBeenCalledTimes(1)
    expect(onCommit).not.toHaveBeenCalled()
  })
})
