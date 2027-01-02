import { expect, test } from 'vitest'
import { parseCanvas } from '@memomori-app/shade/file/lib/canvas/canvas'

const box = { x: 0, y: 0, width: 200, height: 100 }

function read(data: unknown) {
  const canvas = parseCanvas(JSON.stringify(data))
  if (!canvas.ok) throw new Error(canvas.error)
  return canvas
}

test('cards that can’t be drawn are counted, and the others stay', () => {
  const canvas = read({
    nodes: [
      { ...box, id: 'a', type: 'text', text: 'Hi' },
      { ...box, id: 'a', type: 'text', text: 'The same id again' },
      { ...box, id: 'no size', width: 0, type: 'text' },
      { ...box, id: 'far', x: 1e300, type: 'text' },
      { ...box, id: 'no file', type: 'file' },
      { ...box, id: 'unknown', type: 'video' },
      null,
    ],
  })
  expect(canvas.cards).toMatchObject([{ id: 'a', text: 'Hi' }])
  expect(canvas.unreadable).toBe(6)
})

test('an edge needs both of its ends, and points at the second one', () => {
  const canvas = read({
    nodes: [
      { ...box, id: 'a', type: 'text', text: '' },
      { ...box, id: 'b', type: 'group' },
    ],
    edges: [
      { id: '1', fromNode: 'a', toNode: 'b' },
      { id: '2', fromNode: 'a', toNode: 'gone' },
      { id: '1', fromNode: 'b', toNode: 'a', fromEnd: 'arrow', toEnd: 'none' },
    ],
  })
  expect(canvas.edges).toMatchObject([
    { from: { id: 'a' }, to: { id: 'b' }, fromArrow: false, toArrow: true },
    { from: { id: 'b' }, to: { id: 'a' }, fromArrow: true, toArrow: false },
  ])
})

test('only presets and hex codes are colors', () => {
  const colorOf = (color: unknown) =>
    read({ nodes: [{ ...box, id: 'a', type: 'text', color }] }).cards[0]!.color
  expect(colorOf('1')).toContain('#')
  expect(colorOf('#ff8800')).toBe('#ff8800')
  for (const color of ['7', 'constructor', 'url(https://example.com)', 1])
    expect(colorOf(color)).toBeUndefined()
})

test('an empty file is an empty canvas, and other JSON is not a canvas', () => {
  expect(parseCanvas(' ')).toMatchObject({ ok: true, bounds: null })
  for (const content of ['[]', 'null', '"a"', '{"nodes":1}', '{'])
    expect(parseCanvas(content).ok).toBe(false)
})
