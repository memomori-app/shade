import '../../../../test-styles.css'
import { afterEach, describe, test, expect, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render, screen, fireEvent } from '@testing-library/react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'

afterEach(() => page.viewport(1280, 900))

describe('Button', () => {
  test('a collapsed button hides its label on a phone but keeps its name', async () => {
    await page.viewport(390, 844)
    render(
      <Button collapse icon={<svg />}>
        Empty trash
      </Button>,
    )

    const button = screen.getByRole('button', { name: 'Empty trash' })
    expect(button.getBoundingClientRect().width).toBe(36)
  })

  test('with an address it is a link', () => {
    const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault())
    render(
      <Button href="/notes" onClick={onClick}>
        Open
      </Button>,
    )

    const link = screen.getByRole('link', { name: 'Open' })
    fireEvent.click(link)

    expect(link.getAttribute('href')).toBe('/notes')
    expect(onClick).toHaveBeenCalledOnce()
  })

  test('a button inside a form does not submit it unless asked to', () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <Button>Plain</Button>
        <Button type="submit">Submit</Button>
      </form>,
    )

    fireEvent.click(screen.getByText('Plain'))
    expect(onSubmit).not.toHaveBeenCalled()

    fireEvent.click(screen.getByText('Submit'))
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  test('a button that turns pending keeps the focus and ignores clicks', () => {
    const onClick = vi.fn()
    const { rerender } = render(<Button onClick={onClick}>Save</Button>)
    const button = screen.getByRole('button', { name: 'Save' })
    button.focus()

    rerender(
      <Button pending disabled onClick={onClick}>
        Save
      </Button>,
    )
    fireEvent.click(button)

    expect(document.activeElement).toBe(button)
    expect(button.getAttribute('aria-busy')).toBe('true')
    expect(onClick).not.toHaveBeenCalled()
  })

  test('a pending submit button holds back its form', () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit" pending>
          Save
        </Button>
      </form>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(onSubmit).not.toHaveBeenCalled()
  })

  test.each([{ disabled: true }, { pending: true }])(
    'a link with %o goes nowhere',
    (state) => {
      const onClick = vi.fn()
      render(
        <Button href="/notes" onClick={onClick} {...state}>
          Open
        </Button>,
      )

      const link = screen.getByRole('link', { name: 'Open' })
      fireEvent.click(link)

      expect(link.hasAttribute('href')).toBe(false)
      expect(link.getAttribute('aria-disabled')).toBe('true')
      expect(onClick).not.toHaveBeenCalled()
    },
  )

  test('a link that turns pending keeps the focus', () => {
    const { rerender } = render(<Button href="/notes">Open</Button>)
    const link = screen.getByRole('link', { name: 'Open' })
    link.focus()

    rerender(
      <Button href="/notes" pending>
        Open
      </Button>,
    )

    expect(document.activeElement).toBe(link)
  })
})
