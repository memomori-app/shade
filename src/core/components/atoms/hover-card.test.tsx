import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { HoverCard } from '@memomori-app/shade/core/components/atoms/hover-card'
import '../../../../test-styles.css'

afterEach(() => {
  window.getSelection()?.removeAllRanges()
  cleanup()
})

function setup({ top = 40, height = 40 } = {}) {
  const onClose = vi.fn()
  const onPointerLeave = vi.fn()
  const anchor = {
    getBoundingClientRect: () => new DOMRect(40, top, 80, 20),
  }
  const card = (height: number) => (
    <>
      <p>The page behind</p>
      <HoverCard
        open
        anchor={anchor}
        onClose={onClose}
        onPointerLeave={onPointerLeave}
        data-testid="card"
      >
        <p style={{ height }}>Hang the prints in order.</p>
      </HoverCard>
    </>
  )
  const { rerender } = render(card(height))
  return {
    onClose,
    onPointerLeave,
    popup: screen.getByTestId('card'),
    text: screen.getByText('Hang the prints in order.').firstChild!,
    page: screen.getByText('The page behind').firstChild!,
    grow: (height: number) => rerender(card(height)),
  }
}

const frames = () =>
  new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve)),
  )

test('a drag that leaves the card selects nothing on the page behind it', async () => {
  const { popup, text, page, onClose, onPointerLeave } = setup()
  const selection = window.getSelection()!

  fireEvent.pointerDown(popup, { button: 0, pointerType: 'mouse' })
  selection.setBaseAndExtent(text, 5, text, 8)
  await frames()
  selection.setBaseAndExtent(text, 5, page, 3)
  fireEvent.pointerLeave(popup)
  await frames()

  expect(popup.contains(selection.focusNode)).toBe(true)

  selection.setBaseAndExtent(text, 5, text, 12)
  fireEvent.pointerUp(document.body)
  await frames()
  fireEvent.pointerLeave(popup)

  expect(selection.toString()).toBe('the pri')
  expect(onPointerLeave).not.toHaveBeenCalled()
  expect(onClose).not.toHaveBeenCalled()
})

test('a press that ends outside the card with nothing selected closes it', async () => {
  const { popup, onClose } = setup()

  fireEvent.pointerDown(popup, { button: 0, pointerType: 'mouse' })
  fireEvent.pointerUp(document.body)

  await waitFor(() => expect(onClose).toHaveBeenCalledOnce())
})

test('content that loads in keeps the card on the side where it opened', async () => {
  const top = 500
  const { popup, grow } = setup({ top })
  await waitFor(() =>
    expect(popup.getBoundingClientRect().bottom).toBeLessThanOrEqual(top),
  )

  grow(3000)
  await frames()

  expect(popup.getBoundingClientRect().bottom).toBeLessThanOrEqual(top)
})

test('a card above its link never covers the link while content loads in', async () => {
  const top = 500
  const { popup, grow } = setup({ top })
  await waitFor(() =>
    expect(popup.getBoundingClientRect().bottom).toBeLessThanOrEqual(top),
  )

  grow(300)

  expect(popup.getBoundingClientRect().bottom).toBeLessThanOrEqual(top)
})

test('a closing card keeps its content and place, though the caller has already dropped them', () => {
  const anchor = { getBoundingClientRect: () => new DOMRect(40, 40, 80, 20) }
  const { rerender } = render(
    <HoverCard open anchor={anchor} onClose={() => {}} data-testid="card">
      <p>Hang the prints in order.</p>
    </HoverCard>,
  )
  const popup = screen.getByTestId('card')

  rerender(
    <HoverCard
      open={false}
      anchor={undefined}
      onClose={() => {}}
      data-testid="card"
    />,
  )

  expect(popup.textContent).toBe('Hang the prints in order.')
})
