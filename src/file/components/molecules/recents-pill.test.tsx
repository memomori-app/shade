import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { RecentsPill } from '@memomori-app/shade/file/components/molecules/recents-pill'

test('a press asks for the other state', () => {
  const onChange = vi.fn()
  const { rerender } = render(
    <RecentsPill pressed={false} onChange={onChange} />,
  )
  const pill = () => screen.getByRole('button', { name: 'Recents' })
  fireEvent.click(pill())
  expect(onChange).toHaveBeenLastCalledWith(true)
  rerender(<RecentsPill pressed onChange={onChange} />)
  expect(pill().getAttribute('aria-pressed')).toBe('true')
  fireEvent.click(pill())
  expect(onChange).toHaveBeenLastCalledWith(false)
})
