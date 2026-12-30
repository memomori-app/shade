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

test('a drawing from an editor that was redrawn is replaced once in an editor that was not', async () => {
  const render = vi.fn(async () => `drawn ${render.mock.calls.length}`)
  const draw = drawHtml(render)
  const show = async (round: number) => {
    const el = document.createElement('div')
    draw(el, 'x', 'math', round)
    await new Promise((resolve) => setTimeout(resolve))
    return el.textContent
  }
  expect(await show(2)).toBe('drawn 1')
  expect(await show(0)).toBe('drawn 2')
  expect(await show(0)).toBe('drawn 2')
  expect(render).toHaveBeenCalledTimes(2)
})
