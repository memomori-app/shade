import '../../../../test-styles.css'
import { useEffect } from 'react'
import { render, screen } from '@testing-library/react'
import { userEvent } from 'vitest/browser'
import { expect, test, vi } from 'vitest'
import { CanvasView } from '@memomori-app/shade/file/components/organisms/canvas-view'

const text = (id: string, x: number, y = 0) => ({
  id,
  type: 'text',
  text: id,
  x,
  y,
  width: 200,
  height: 100,
})

const board = (...nodes: object[]) => JSON.stringify({ nodes })

function Card({ text, onLeave }: { text: string; onLeave?: () => void }) {
  useEffect(() => onLeave, [onLeave])
  return <p>Card {text}</p>
}

function view(
  content: string,
  props: Partial<React.ComponentProps<typeof CanvasView>> = {},
) {
  return (
    <div style={{ display: 'flex', width: 800, height: 600 }}>
      <CanvasView
        content={content}
        name="plan.canvas"
        renderText={(text) => <Card text={text} />}
        renderFile={({ file }) => <Card text={file} />}
        {...props}
      />
    </div>
  )
}

const frame = () => screen.getByRole('group', { name: 'Canvas plan.canvas' })

test('a card out of view is drawn when it comes into view', async () => {
  render(view(board(text('near', 0), text('far', 20_000))))
  await screen.findByText('Card near')
  await userEvent.click(screen.getByRole('button', { name: 'Show everything' }))
  frame().focus()
  for (let i = 0; i < 24; i++) await userEvent.keyboard('{+}')
  await vi.waitFor(() => expect(screen.queryByText('Card near')).toBeNull())
  expect(screen.queryByText('Card far')).toBeNull()

  await userEvent.keyboard('0')
  await screen.findByText('Card far')
})

test('broken text keeps the last board, and says so', async () => {
  const { rerender } = render(view(board(text('Plan', 0))))
  await screen.findByText('Card Plan')

  rerender(view('{"nodes": ['))
  expect((await screen.findByRole('alert')).textContent).toContain(
    'not valid JSON',
  )
  expect(screen.getByText('Card Plan')).toBeTruthy()

  rerender(view(board(text('New plan', 0))))
  await screen.findByText('Card New plan')
  expect(screen.queryByRole('alert')).toBeNull()
})

test('dragging from a file name moves the board and opens nothing', async () => {
  const onOpenFile = vi.fn()
  render(
    view(board({ ...text('a', 0), type: 'file', file: 'trips/Kyoto.md' }), {
      fileHref: () => '#kyoto',
      onOpenFile,
    }),
  )
  const link = await screen.findByRole('link', { name: 'Kyoto' })
  const before = link.getBoundingClientRect().x
  await userEvent.dragAndDrop(link, frame(), {
    targetPosition: { x: 20, y: 20 },
  })
  await vi.waitFor(() =>
    expect(link.getBoundingClientRect().x).toBeLessThan(before - 50),
  )
  expect(onOpenFile).not.toHaveBeenCalled()

  await userEvent.click(link)
  expect(onOpenFile).toHaveBeenCalledExactlyOnceWith('trips/Kyoto.md', '')
})

test('inside a page, the wheel scrolls the page and only zooms with Ctrl', async () => {
  render(view(board(text('a', 0)), { embedded: true }))
  await screen.findByText('Card a')
  const wheel = (init: WheelEventInit) =>
    frame().dispatchEvent(
      new WheelEvent('wheel', {
        deltaY: 50,
        bubbles: true,
        cancelable: true,
        ...init,
      }),
    )
  expect(wheel({})).toBe(true)
  expect(wheel({ ctrlKey: true })).toBe(false)
})

test('zooming keeps the cards that stay in view', async () => {
  const onLeave = vi.fn()
  render(
    view(board(text('a', 0)), {
      renderText: (text) => <Card text={text} onLeave={onLeave} />,
    }),
  )
  await screen.findByText('Card a')
  onLeave.mockClear()
  await userEvent.click(screen.getByRole('button', { name: 'Zoom in' }))
  await new Promise((resolve) => setTimeout(resolve, 300))
  expect(onLeave).not.toHaveBeenCalled()
})
