import { expect, test, vi } from 'vitest'
import { drawHtml } from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'

test('a slow drawing from before a redraw does not replace the newer one', async () => {
  const pending: ((html: string) => void)[] = []
  const draw = drawHtml(() => new Promise((resolve) => pending.push(resolve)))
  const erase = draw(document.createElement('div'), 'x', 'math', 0)
  erase?.()
  const el = document.createElement('div')
  draw(el, 'x', 'math', 1)
  pending[1]!('new')
  await vi.waitFor(() => expect(el.textContent).toBe('new'), { interval: 1 })
  pending[0]!('old')
  await new Promise((resolve) => setTimeout(resolve))
  const again = document.createElement('div')
  draw(again, 'x', 'math', 1)
  expect(again.textContent).toBe('new')
})
