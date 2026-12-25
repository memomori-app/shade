import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { MiddleTruncate } from '@memomori-app/shade/core/components/atoms/middle-truncate'
import '../../../../.storybook/styles.css'

test('a long name loses its middle, not its end, where names tend to differ', () => {
  const { container } = render(
    <div style={{ display: 'flex', width: 120 }}>
      <MiddleTruncate text="client-projects-2026-acme-west" />
    </div>,
  )

  const [head, tail] = screen
    .getByText('client-projects-2026-acme-west')
    .parentElement!.querySelectorAll('[aria-hidden]')
  expect(head.scrollWidth).toBeGreaterThan(head.clientWidth)
  expect(tail.textContent).toBe('me-west')
  expect(tail.getBoundingClientRect().right).toBeLessThanOrEqual(
    (container.firstChild as HTMLElement).getBoundingClientRect().right,
  )
})

test('the kept end never splits an emoji or an accent from its letter', () => {
  render(<MiddleTruncate text={'family-photos-2026-a-👨‍👩‍👧-noe\u0301l'} />)

  const [, tail] = screen
    .getByText('family-photos-2026-a-👨‍👩‍👧-noe\u0301l')
    .parentElement!.querySelectorAll('[aria-hidden]')
  expect(tail.textContent).toBe('-👨‍👩‍👧-noe\u0301l')
})
