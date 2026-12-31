import { useLayoutEffect, useRef } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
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

test('a detail whose condition is false counts as closed', () => {
  render(<ListDetail list={list} detail={false} listHidden />)

  expect(pane().hasAttribute('inert')).toBe(false)
})

test('a swipe that scrolls a wide table back does not close the detail', () => {
  compact = true
  const onBack = vi.fn()
  render(
    <ListDetail
      list={list}
      detail={
        <div data-testid="table" style={{ width: 200, overflow: 'auto' }}>
          <div style={{ width: 900 }}>Wide</div>
        </div>
      }
      onBack={onBack}
    />,
  )
  const node = screen.getByText('Wide')
  const swipe = () => {
    const touch = (clientX: number) =>
      new Touch({ identifier: 1, target: node, clientX, clientY: 100 })
    fireEvent.touchStart(node, { touches: [touch(10)] })
    fireEvent.touchEnd(node, { changedTouches: [touch(130)] })
  }

  screen.getByTestId('table').scrollLeft = 300
  swipe()
  expect(onBack).not.toHaveBeenCalled()

  screen.getByTestId('table').scrollLeft = 0
  swipe()
  expect(onBack).toHaveBeenCalledOnce()
})

test('the detail keeps what it showed while it slides away', async () => {
  compact = true
  function Editor() {
    const ref = useRef<HTMLParagraphElement>(null)
    useLayoutEffect(() => {
      const node = ref.current!
      node.textContent = 'Written by an editor'
      return () => node.replaceChildren()
    }, [])
    return <p ref={ref} />
  }
  const { rerender } = render(<ListDetail list={list} detail={<Editor />} />)

  rerender(<ListDetail list={list} />)
  expect(await screen.findByText('Written by an editor')).toBeTruthy()
})
