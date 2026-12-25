import { render } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { useHeldWhileClosed } from '@memomori-app/shade/core/hooks/use-held-while-closed'

function Held({ open }: { open: boolean }) {
  const shown = useHeldWhileClosed(open, { name: 'notes' })
  return <p>{shown.name}</p>
}

test('a value rebuilt on every render never settles while open, so callers pass a stable one', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})

  const { rerender } = render(<Held open />)

  expect(() => rerender(<Held open />)).toThrow(/Too many re-renders/)
})
