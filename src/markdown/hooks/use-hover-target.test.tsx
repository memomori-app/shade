import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import {
  LINK_HOVER_CLOSE_MS,
  LINK_HOVER_OPEN_MS,
  LINK_HOVER_SWITCH_MS,
  useHoverTarget,
} from '@memomori-app/shade/markdown/hooks/use-hover-target'

type Card = ReturnType<typeof useHoverTarget<{ name: string }>>

let card: Card

function Harness() {
  card = useHoverTarget<{ name: string }>(true)
  return (
    card.hovered && (
      <div
        {...card.cardHandlers}
        data-testid="card"
        style={{
          position: 'fixed',
          left: 200,
          top: 100,
          width: 400,
          height: 300,
        }}
      >
        {card.hovered.name}
      </div>
    )
  )
}

const link = (name: string) => ({
  key: name,
  name,
  anchor: document.body,
  live: () => true,
})

const move = (x: number, y: number) =>
  fireEvent.pointerMove(document.body, { clientX: x, clientY: y })
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))
const shown = () => card.hovered?.name ?? null

beforeEach(() => {
  vi.useFakeTimers()
  render(<Harness />)
  act(() => card.enter(link('plan')))
  wait(LINK_HOVER_OPEN_MS)
  move(100, 90)
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

test('a slow diagonal move from the link to the card keeps the card open', () => {
  act(() => card.leave())
  for (let step = 1; step <= 10; step++) {
    move(100 + step * 9, 90 + step * 10)
    wait(LINK_HOVER_CLOSE_MS - 50)
  }
  expect(shown()).toBe('plan')
})

test('crossing another link on the way to the card does not swap the card', () => {
  act(() => card.leave())
  move(120, 110)
  act(() => card.enter(link('budget')))
  wait(LINK_HOVER_SWITCH_MS + 10)
  move(140, 130)
  act(() => card.leave())
  move(160, 150)
  wait(LINK_HOVER_SWITCH_MS + 10)
  expect(shown()).toBe('plan')
})

test('resting on another link on the way switches to its card', () => {
  act(() => card.leave())
  move(120, 110)
  act(() => card.enter(link('budget')))
  wait(LINK_HOVER_CLOSE_MS)
  expect(shown()).toBe('budget')
})

test('moving away from the card closes it, even while the pointer keeps moving', () => {
  act(() => card.leave())
  for (let step = 1; step <= 6; step++) {
    move(100 - step * 10, 90)
    wait(LINK_HOVER_CLOSE_MS / 5)
  }
  expect(shown()).toBeNull()
})
