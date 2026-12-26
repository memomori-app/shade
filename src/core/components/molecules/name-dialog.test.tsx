import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { NameDialog } from '@memomori-app/shade/core/components/molecules/name-dialog'

function setup(props: Partial<Parameters<typeof NameDialog>[0]> = {}) {
  const onSubmit = vi.fn()
  const onClose = vi.fn()
  const { rerender } = render(
    <NameDialog
      open
      title="New Directory"
      submitLabel="Create"
      pending={false}
      onClose={onClose}
      onSubmit={onSubmit}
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
    rerenderWith: (next: Partial<Parameters<typeof NameDialog>[0]>) =>
      rerender(
        <NameDialog
          open
          title="New Directory"
          submitLabel="Create"
          pending={false}
          onClose={onClose}
          onSubmit={onSubmit}
          {...props}
          {...next}
        />,
      ),
  }
}

describe('NameDialog', () => {
  test('submits the trimmed name', () => {
    const { onSubmit, input, submit } = setup()

    fireEvent.change(input, { target: { value: '  Work notes  ' } })
    fireEvent.click(submit())

    expect(onSubmit).toHaveBeenCalledWith('Work notes')
  })

  test('will not submit a blank name to the server', () => {
    const { onSubmit, input, form, submit } = setup()
    expect(submit().hasAttribute('disabled')).toBe(true)

    fireEvent.change(input, { target: { value: '   ' } })

    expect(submit().hasAttribute('disabled')).toBe(true)
    fireEvent.submit(form)
    expect(onSubmit).not.toHaveBeenCalled()
  })

  test('re-opening discards an abandoned edit', () => {
    const { input, rerenderWith } = setup({ defaultValue: 'Archive' })
    expect(input.value).toBe('Archive')

    fireEvent.change(input, { target: { value: 'typo' } })
    rerenderWith({ open: false })
    rerenderWith({ open: true })

    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe(
      'Archive',
    )
  })

  test('locks the form while the mutation is in flight', () => {
    const { input, submit } = setup({ pending: true })

    expect(input.hasAttribute('readonly')).toBe(true)
    expect(submit().getAttribute('aria-disabled')).toBe('true')
  })

  test('a server field error is tied to the input and keeps the typed name', () => {
    const { input } = setup({
      defaultValue: 'Work',
      fieldError: 'has already been taken',
    })

    expect(input.value).toBe('Work')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(
      document.getElementById(input.getAttribute('aria-describedby')!)
        ?.textContent,
    ).toBe('has already been taken')
  })

  test('cancel closes without submitting', () => {
    const { onSubmit, onClose, input } = setup()

    fireEvent.change(input, { target: { value: 'Work' } })
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
