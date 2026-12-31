import { StrictMode } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { ListDetail } from '@memomori-app/shade/core/components/molecules/list-detail'
import '../../../../.storybook/styles.css'

let compact = false

vi.mock('@memomori-app/shade/core/hooks/use-is-compact', () => ({
  useIsCompact: () => compact,
}))

afterEach(() => {
  cleanup()
  compact = false
})

const list = <input aria-label="List" />
const detail = <p>Detail</p>
const pane = () => screen.getByLabelText('List').closest('[data-list]')!

test('the list stays mounted while a detail opens and closes beside it', () => {
  const { rerender } = render(<ListDetail list={list} />)
  const input = screen.getByLabelText('List')

  rerender(<ListDetail list={list} detail={detail} />)
  expect(screen.getByLabelText('List')).toBe(input)
  expect(pane().hasAttribute('inert')).toBe(false)

  rerender(<ListDetail list={list} />)
  expect(screen.getByLabelText('List')).toBe(input)
})

test('a hidden list is inert, and is not mounted until it is first shown', () => {
  const { rerender } = render(
    <ListDetail list={list} detail={detail} listHidden />,
  )
  expect(screen.queryByLabelText('List')).toBeNull()

  rerender(<ListDetail list={list} detail={detail} />)
  rerender(<ListDetail list={list} detail={detail} listHidden />)
  expect(pane().hasAttribute('inert')).toBe(true)
})

test('listHidden has no say when there is no detail', () => {
  render(<ListDetail list={list} listHidden />)

  expect(pane().hasAttribute('inert')).toBe(false)
})

test('on a phone a closed detail slides out, and strict mode leaves no copy of an open one', async () => {
  compact = true
  const { rerender } = render(
    <StrictMode>
      <ListDetail list={list} detail={detail} />
    </StrictMode>,
  )
  await act(async () => {})
  expect(screen.getAllByText('Detail')).toHaveLength(1)

  rerender(
    <StrictMode>
      <ListDetail list={list} />
    </StrictMode>,
  )
  await act(async () => {})
  expect(screen.getByText('Detail').closest('[inert]')).not.toBeNull()
})

test('on a phone a swipe from the left edge goes back, and one from the middle does not', () => {
  compact = true
  const onBack = vi.fn()
  render(<ListDetail list={list} detail={detail} onBack={onBack} />)
  const node = screen.getByText('Detail')
  const touch = (clientX: number) =>
    new Touch({ identifier: 1, target: node, clientX, clientY: 100 })
  const swipe = (from: number, to: number) => {
    fireEvent.touchStart(node, { touches: [touch(from)] })
    fireEvent.touchEnd(node, { changedTouches: [touch(to)] })
  }

  swipe(200, 320)
  expect(onBack).not.toHaveBeenCalled()
  swipe(10, 130)
  expect(onBack).toHaveBeenCalledTimes(1)
})
