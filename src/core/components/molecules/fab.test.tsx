import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { FabButton } from '@memomori-app/shade/core/components/molecules/fab'

test('a button with an address is a link, so it opens in a new tab', () => {
  render(
    <FabButton label="New page" href="/new">
      +
    </FabButton>,
  )

  expect(
    screen.getByRole('link', { name: 'New page' }).getAttribute('href'),
  ).toBe('/new')
})

test('a pending button takes no second click', () => {
  const onClick = vi.fn()
  render(
    <FabButton label="Add" pending onClick={onClick}>
      +
    </FabButton>,
  )

  fireEvent.click(screen.getByRole('button', { name: 'Add' }))

  expect(onClick).not.toHaveBeenCalled()
})
