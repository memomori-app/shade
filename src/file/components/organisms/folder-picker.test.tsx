import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, expect, test, vi } from 'vitest'
import {
  FolderPicker,
  type FolderPickerRow,
} from '@memomori-app/shade/file/components/organisms/folder-picker'

afterEach(cleanup)

const rows: FolderPickerRow[] = [
  { id: 'garden', label: 'Garden', expanded: true, depth: 0 },
  { id: 'garden/beds', label: 'Beds', expanded: false, depth: 1 },
  { id: 'kitchen', label: 'Kitchen', depth: 0, disabled: true },
]

function setup({ active = null as string | null, query = '' } = {}) {
  const onPick = vi.fn()
  const onToggle = vi.fn()
  function Picker() {
    const [activeId, setActiveId] = useState(active)
    return (
      <FolderPicker
        tree
        label="Find a folder"
        listLabel="Folders"
        placeholder="Find a folder"
        query={query}
        onQueryChange={() => {}}
        rows={rows}
        activeId={activeId}
        onActiveChange={setActiveId}
        onPick={(row) => onPick(row.id)}
        onToggle={(row) => onToggle(row.id)}
        hints={[]}
      />
    )
  }
  render(<Picker />)
  const input = screen.getByRole('combobox')
  return {
    onPick,
    onToggle,
    press: (key: string, init = {}) =>
      fireEvent.keyDown(input, { key, ...init }),
    activeName: () =>
      document.getElementById(input.getAttribute('aria-activedescendant') ?? '')
        ?.textContent,
  }
}

test('clicking a name picks the folder and clicking its icon only toggles it', () => {
  const { onPick, onToggle } = setup()
  const beds = screen.getByRole('treeitem', { name: 'Beds' })

  fireEvent.click(beds.querySelector('[data-toggle]')!)
  expect(onToggle).toHaveBeenCalledWith('garden/beds')
  expect(onPick).not.toHaveBeenCalled()

  fireEvent.click(screen.getByText('Beds'))
  expect(onPick).toHaveBeenCalledWith('garden/beds')
})

test('a disabled folder takes neither a click nor Enter', () => {
  const { onPick, press } = setup({ active: 'kitchen' })

  fireEvent.click(screen.getByText('Kitchen'))
  press('Enter')

  expect(onPick).not.toHaveBeenCalled()
})

test('a held Enter picks nothing, so the key that opened the picker cannot answer it', () => {
  const { onPick, press } = setup({ active: 'garden' })

  press('Enter', { repeat: true })
  expect(onPick).not.toHaveBeenCalled()

  press('Enter')
  expect(onPick).toHaveBeenCalledWith('garden')
})

test('the side arrows open, close and step between a folder and its parent', () => {
  const { onToggle, press, activeName } = setup({ active: 'garden' })

  press('ArrowRight')
  expect(activeName()).toBe('Beds')
  press('ArrowRight')
  expect(onToggle).toHaveBeenLastCalledWith('garden/beds')
  press('ArrowLeft')
  expect(activeName()).toBe('Garden')
  press('ArrowLeft')
  expect(onToggle).toHaveBeenLastCalledWith('garden')
})

test('the side arrows move the caret once there is text', () => {
  const { onToggle, press, activeName } = setup({
    active: 'garden',
    query: 'be',
  })

  press('ArrowRight')
  press('ArrowLeft')

  expect(activeName()).toBe('Garden')
  expect(onToggle).not.toHaveBeenCalled()
})
