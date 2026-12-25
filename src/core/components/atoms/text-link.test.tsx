import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { TextLink } from '@memomori-app/shade/core/components/atoms/text-link'

test('without an address it is a button', () => {
  const onClick = vi.fn()
  render(<TextLink onClick={onClick}>Undo</TextLink>)

  fireEvent.click(screen.getByRole('button', { name: 'Undo' }))

  expect(onClick).toHaveBeenCalledOnce()
})

test('a link to a new tab cannot reach back to the page', () => {
  render(
    <TextLink href="https://example.com" newTab>
      Guide
    </TextLink>,
  )

  const link = screen.getByRole('link', { name: 'Guide' })
  expect(link.getAttribute('target')).toBe('_blank')
  expect(link.getAttribute('rel')).toContain('noopener')
})
