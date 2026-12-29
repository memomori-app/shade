import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, expect, test, vi } from 'vitest'
import { useListNavigation } from '@memomori-app/shade/core/hooks/use-list-navigation'

afterEach(cleanup)

function List({
  onPick,
  initial = 0,
}: {
  onPick: (index: number) => void
  initial?: number
}) {
  const [active, setActive] = useState(initial)
  const { inputProps, listProps, optionProps } = useListNavigation({
    count: 3,
    active,
    onActiveChange: setActive,
    onPick,
  })
  return (
    <>
      <input {...inputProps} />
      <div {...listProps}>
        {['fern', 'moss', 'reed'].map((name, index) => (
          <div key={name} {...optionProps(index)}>
            {name}
          </div>
        ))}
      </div>
    </>
  )
}

test('the arrow keys wrap around the list and Enter picks the active row', () => {
  const onPick = vi.fn()
  render(<List onPick={onPick} />)
  const input = screen.getByRole('combobox')

  fireEvent.keyDown(input, { key: 'ArrowUp' })
  fireEvent.keyDown(input, { key: 'Enter' })
  fireEvent.keyDown(input, { key: 'ArrowDown' })
  fireEvent.keyDown(input, { key: 'Enter' })

  expect(onPick.mock.calls).toEqual([[2], [0]])
})

test('Enter that finishes a composed word picks nothing', () => {
  const onPick = vi.fn()
  render(<List onPick={onPick} />)

  fireEvent.keyDown(screen.getByRole('combobox'), {
    key: 'Enter',
    isComposing: true,
  })

  expect(onPick).not.toHaveBeenCalled()
})

test('the input points a screen reader at the active row', () => {
  render(<List onPick={() => {}} />)
  const input = screen.getByRole('combobox')
  const active = () =>
    document.getElementById(input.getAttribute('aria-activedescendant')!)

  expect(input.getAttribute('aria-controls')).toBe(
    screen.getByRole('listbox').id,
  )
  expect(active()?.textContent).toBe('fern')

  fireEvent.keyDown(input, { key: 'ArrowDown' })

  expect(active()?.textContent).toBe('moss')
  expect(active()?.getAttribute('aria-selected')).toBe('true')
})

test('with no active row Enter picks nothing and ArrowUp starts at the end', () => {
  const onPick = vi.fn()
  render(<List onPick={onPick} initial={-1} />)
  const input = screen.getByRole('combobox')

  expect(input.getAttribute('aria-activedescendant')).toBeNull()
  fireEvent.keyDown(input, { key: 'Enter' })
  expect(onPick).not.toHaveBeenCalled()

  fireEvent.keyDown(input, { key: 'ArrowUp' })
  fireEvent.keyDown(input, { key: 'Enter' })
  expect(onPick).toHaveBeenCalledWith(2)
})
