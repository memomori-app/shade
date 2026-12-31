import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { FloatingButton } from '@memomori-app/shade/core/components/molecules/floating-button'

test('a button with an address is a link, so it opens in a new tab', () => {
  render(
    <FloatingButton label="New page" href="/new">
      +
    </FloatingButton>,
  )

  expect(
    screen.getByRole('link', { name: 'New page' }).getAttribute('href'),
  ).toBe('/new')
})

test('a pending button takes no second click', () => {
  const onClick = vi.fn()
  render(
    <FloatingButton label="Add" pending onClick={onClick}>
      +
    </FloatingButton>,
  )

  fireEvent.click(screen.getByRole('button', { name: 'Add' }))

  expect(onClick).not.toHaveBeenCalled()
})
