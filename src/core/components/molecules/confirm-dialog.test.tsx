import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { ConfirmDialog } from '@memomori-app/shade/core/components/molecules/confirm-dialog'
import {
  finishAnimations,
  controlAnimations,
} from '@memomori-app/shade/core/test-fixtures/animations'

describe('ConfirmDialog', () => {
  test('closing keeps the text in place while the dialog animates away', async () => {
    const dialog = (open: boolean) => (
      <ConfirmDialog
        open={open}
        title={open ? 'Delete API key' : ''}
        description={open ? 'The key "ci" will be revoked.' : ''}
        requireText={open ? 'ci' : undefined}
        confirmLabel={open ? 'Delete key' : undefined}
        destructive={open}
        onClose={() => {}}
        onConfirm={() => {}}
      />
    )
    const { rerender } = render(dialog(true))
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'ci' } })
    controlAnimations()

    rerender(dialog(false))

    expect(screen.getByText('The key "ci" will be revoked.')).toBeTruthy()
    expect(screen.getByDisplayValue('ci')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Delete key' })).toBeTruthy()
    await finishAnimations()
    expect(screen.queryByText('Delete API key')).toBeNull()
  })

  test('a second way out sits between Cancel and the answer that Enter picks', async () => {
    const onSelect = vi.fn()
    render(
      <ConfirmDialog
        open
        title="Save changes to plan.md?"
        description="They are lost otherwise."
        confirmLabel="Save"
        alternative={{ label: "Don't save", onSelect }}
        initialFocus="confirm"
        onClose={() => {}}
        onConfirm={() => {}}
      />,
    )

    await waitFor(
      () =>
        expect(document.activeElement).toBe(
          screen.getByRole('button', { name: 'Save' }),
        ),
      { interval: 1 },
    )
    fireEvent.click(screen.getByRole('button', { name: "Don't save" }))
    expect(onSelect).toHaveBeenCalledTimes(1)
  })

  test('confirms immediately when no requireText is set', () => {
    const onConfirm = vi.fn()

    render(
      <ConfirmDialog
        open
        title="Discard changes?"
        description="Unsaved changes will be lost."
        confirmLabel="Discard"
        onClose={() => {}}
        onConfirm={onConfirm}
      />,
    )

    const confirmButton = screen.getByRole('button', { name: 'Discard' })
    expect(confirmButton.getAttribute('disabled')).toBeNull()

    fireEvent.click(confirmButton)
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  test('requires an exact name match before enabling confirm', () => {
    const onConfirm = vi.fn()

    render(
      <ConfirmDialog
        open
        title="Delete tag?"
        description="Delete this tag."
        confirmLabel="Delete tag"
        destructive
        requireText="project"
        onClose={() => {}}
        onConfirm={onConfirm}
      />,
    )

    const confirmButton = screen.getByRole('button', {
      name: 'Delete tag',
    })
    expect(confirmButton.getAttribute('disabled')).not.toBeNull()

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'wrong' },
    })
    expect(confirmButton.getAttribute('disabled')).not.toBeNull()

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'project' },
    })
    expect(confirmButton.getAttribute('disabled')).toBeNull()

    fireEvent.click(confirmButton)
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  test('ignores whitespace around the typed confirmation', () => {
    const onConfirm = vi.fn()

    render(
      <ConfirmDialog
        open
        title="Delete tag?"
        description="Delete this tag."
        confirmLabel="Delete tag"
        requireText="project"
        onClose={() => {}}
        onConfirm={onConfirm}
      />,
    )

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: '  project  ' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Delete tag' }))

    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  test('clears the typed confirmation when the dialog is re-opened', () => {
    // Otherwise the text typed for one target would arm the confirm button for
    // whatever the dialog is re-opened on next.
    const { rerender } = render(
      <ConfirmDialog
        open
        title="Delete tag?"
        description="Delete this tag."
        requireText="project"
        onClose={() => {}}
        onConfirm={() => {}}
      />,
    )

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'project' },
    })

    const props = {
      title: 'Delete tag?',
      description: 'Delete this tag.',
      requireText: 'project',
      onClose: () => {},
      onConfirm: () => {},
    }
    rerender(<ConfirmDialog open={false} {...props} />)
    rerender(<ConfirmDialog open {...props} />)

    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('')
    expect(
      screen.getByRole('button', { name: 'Continue' }).getAttribute('disabled'),
    ).not.toBeNull()
  })

  test('clears the typed confirmation when the required text changes', () => {
    const { rerender } = render(
      <ConfirmDialog
        open
        title="Delete tag?"
        description="Delete this tag."
        requireText="project"
        onClose={() => {}}
        onConfirm={() => {}}
      />,
    )

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'project' },
    })

    rerender(
      <ConfirmDialog
        open
        title="Delete tag?"
        description="Delete this tag."
        requireText="other"
        onClose={() => {}}
        onConfirm={() => {}}
      />,
    )

    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('')
  })

  test('blocks a second confirm while the first is pending', () => {
    const onConfirm = vi.fn()

    render(
      <ConfirmDialog
        open
        title="Delete Directory"
        description="Everything inside moves to the trash."
        confirmLabel="Delete"
        pending
        onClose={() => {}}
        onConfirm={onConfirm}
      />,
    )

    const confirmButton = screen.getByRole('button', { name: 'Delete' })
    expect(confirmButton.getAttribute('aria-disabled')).toBe('true')
    fireEvent.click(confirmButton)
    expect(onConfirm).not.toHaveBeenCalled()
  })

  test('cannot be closed while the confirmed action runs, since closing would not stop it', () => {
    const onClose = vi.fn()

    render(
      <ConfirmDialog
        open
        title="Delete forever"
        description="This cannot be undone."
        confirmLabel="Delete forever"
        pending
        onClose={onClose}
        onConfirm={() => {}}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })

    expect(onClose).not.toHaveBeenCalled()
  })

  test('cancel closes without confirming', () => {
    const onClose = vi.fn()
    const onConfirm = vi.fn()

    render(
      <ConfirmDialog
        open
        title="Delete Directory"
        description="Everything inside moves to the trash."
        onClose={onClose}
        onConfirm={onConfirm}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onConfirm).not.toHaveBeenCalled()
  })
})

describe('ConfirmDialog keyboard', () => {
  test('Enter in the confirmation field confirms', () => {
    const onConfirm = vi.fn()

    render(
      <ConfirmDialog
        open
        title="Delete tag?"
        description="Delete this tag."
        confirmLabel="Delete tag"
        requireText="project"
        onClose={() => {}}
        onConfirm={onConfirm}
      />,
    )

    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: 'project' } })
    fireEvent.submit(input.closest('form')!)

    expect(onConfirm).toHaveBeenCalledTimes(1)
  })
})
