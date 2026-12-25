import { useState } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { userEvent } from 'vitest/browser'
import { expect, test, vi } from 'vitest'
import {
  TreeFrame,
  TreeRow,
} from '@memomori-app/shade/core/components/molecules/tree-rows'

function Folders({
  onSelect = () => {},
}: {
  onSelect?: (name: string) => void
}) {
  const [open, setOpen] = useState(false)
  const row = (name: string, depth: number, expanded?: boolean) => (
    <TreeRow
      depth={depth}
      icon={null}
      selected={name === 'garden'}
      expanded={expanded}
      onSelect={() => onSelect(name)}
      onToggle={
        expanded === undefined ? undefined : () => setOpen((was) => !was)
      }
    >
      {name}
    </TreeRow>
  )
  return (
    <>
      <button type="button">before</button>
      <TreeFrame label="Folders">
        {row('archive', 0)}
        {row('garden', 0, open)}
        {open && row('beds', 1)}
        {row('recipes', 0)}
      </TreeFrame>
      <button type="button">after</button>
    </>
  )
}

const press = (key: string) =>
  fireEvent.keyDown(document.activeElement!, { key })
const focused = () => document.activeElement?.textContent

test('the tree is one tab stop, on the selected row, in both directions', async () => {
  render(<Folders />)
  screen.getByText('before').focus()

  await userEvent.keyboard('{Tab}')
  expect(focused()).toBe('garden')
  await userEvent.keyboard('{Tab}')
  expect(focused()).toBe('after')
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
  expect(focused()).toBe('garden')
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
  expect(focused()).toBe('before')
})

test('Right opens a folder and then enters it, Left leaves it and then closes it', () => {
  render(<Folders />)
  screen.getByRole('tree').focus()

  press('ArrowRight')
  expect(focused()).toBe('garden')
  press('ArrowRight')
  expect(focused()).toBe('beds')
  press('ArrowLeft')
  expect(focused()).toBe('garden')
  press('ArrowLeft')
  expect(screen.queryByText('beds')).toBeNull()
})

test('Up, Down, Home, End and typing move between rows, and Enter picks one', () => {
  const onSelect = vi.fn()
  render(<Folders onSelect={onSelect} />)
  screen.getByRole('tree').focus()

  press('ArrowDown')
  expect(focused()).toBe('recipes')
  press('ArrowUp')
  expect(focused()).toBe('garden')
  press('Home')
  expect(focused()).toBe('archive')
  press('End')
  expect(focused()).toBe('recipes')
  press('g')
  press('a')
  expect(focused()).toBe('garden')
  expect(onSelect).not.toHaveBeenCalled()
  press('Enter')
  expect(onSelect).toHaveBeenCalledWith('garden')
})
