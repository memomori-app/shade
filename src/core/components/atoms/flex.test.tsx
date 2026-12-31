import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

test('a stack can be the landmark it lays out', () => {
  render(
    <Stack as="nav" gap={2} aria-label="Sections">
      <a href="#one">One</a>
    </Stack>,
  )

  expect(screen.getByRole('navigation', { name: 'Sections' })).toBeTruthy()
})
