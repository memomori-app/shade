import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import {
  LINK_HOVER_CLOSE_MS,
  LINK_HOVER_OPEN_MS,
  useRenderedLinkHover,
} from '@memomori-app/shade/markdown/hooks/use-hover-target'

let hovered: ReturnType<
  typeof useRenderedLinkHover<{ note: string | null }>
>['hovered']

function Note() {
  const hover = useRenderedLinkHover(true, 'a[data-note]', (link) => ({
    note: link.getAttribute('data-note'),
  }))
  hovered = hover.hovered
  return (
    <p style={{ width: 120 }} {...hover.linkHandlers}>
      See{' '}
      <a href="#plan" data-note="plan">
        the <em>plan</em> for hanging every print
      </a>{' '}
      or <a href="https://example.com">the shop</a>
    </p>
  )
}

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))

function setup() {
  const { container } = render(<Note />)
  const [note, shop] = container.querySelectorAll('a')
  return { note, shop, word: container.querySelector('em')! }
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

test('resting on a link the app picked opens its target, and other links do nothing', () => {
  const { note, shop } = setup()

  fireEvent.pointerOver(shop, { pointerType: 'mouse' })
  wait(LINK_HOVER_OPEN_MS)
  expect(hovered).toBeNull()

  fireEvent.pointerOver(note, { pointerType: 'mouse' })
  wait(LINK_HOVER_OPEN_MS)
  expect(hovered?.note).toBe('plan')
})

test('moving between words of one link keeps it open, and leaving the link closes it', () => {
  const { note, word } = setup()
  fireEvent.pointerOver(note, { pointerType: 'mouse' })
  wait(LINK_HOVER_OPEN_MS)

  fireEvent.pointerOut(note, { pointerType: 'mouse', relatedTarget: word })
  wait(LINK_HOVER_CLOSE_MS)
  expect(hovered?.note).toBe('plan')

  fireEvent.pointerOut(word, {
    pointerType: 'mouse',
    relatedTarget: document.body,
  })
  wait(LINK_HOVER_CLOSE_MS)
  expect(hovered).toBeNull()
})

test('a finger, or a drag that selects text across the link, opens nothing', () => {
  const { note } = setup()

  fireEvent.pointerOver(note, { pointerType: 'touch' })
  fireEvent.pointerOver(note, { pointerType: 'mouse', buttons: 1 })
  wait(LINK_HOVER_OPEN_MS)
  expect(hovered).toBeNull()

  fireEvent.pointerOver(note, { pointerType: 'mouse' })
  fireEvent.pointerDown(note, { pointerType: 'mouse', buttons: 1 })
  wait(LINK_HOVER_OPEN_MS)
  expect(hovered).toBeNull()
})

test('a link that wraps is anchored to the line under the mouse', () => {
  const { note } = setup()
  const lines = note.getClientRects()
  const first = lines[0]
  expect(lines.length).toBeGreaterThan(1)

  fireEvent.pointerOver(note, {
    pointerType: 'mouse',
    clientX: first.left + 2,
    clientY: first.top + 2,
  })
  wait(LINK_HOVER_OPEN_MS)

  expect(hovered?.anchor.getBoundingClientRect().toJSON()).toEqual(
    first.toJSON(),
  )
})
