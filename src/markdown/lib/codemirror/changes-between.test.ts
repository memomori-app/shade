import { expect, test } from 'vitest'
import { Text } from '@codemirror/state'
import { changesBetween } from '@memomori-app/shade/markdown/lib/codemirror/changes-between'

const apply = (from: string, to: string) =>
  changesBetween(from, to)
    .apply(Text.of(from.split('\n')))
    .toString()

test('random edits to short texts lead to the other text', () => {
  let seed = 7
  const random = (below: number) => {
    seed = (seed * 1103515245 + 12345) % 2147483648
    return (seed >> 8) % below
  }
  const text = () =>
    Array.from({ length: random(9) }, () => 'abc\n\n'[random(5)]).join('') +
    ['', 'tail', '\n'][random(3)]
  for (let i = 0; i < 3000; i++) {
    const from = text()
    const to = text()
    expect(apply(from, to)).toBe(to)
  }
})

test('rewording every third line of a long note stays cheap and small', () => {
  const lines = Array.from({ length: 3000 }, (_, at) =>
    at % 4 ? `- item ${at}` : '',
  )
  const from = lines.join('\n')
  const to = lines
    .map((line, at) => (at % 3 ? line : line.replace('item', 'entry about')))
    .join('\n')
  const started = performance.now()
  const changes = changesBetween(from, to)
  expect(performance.now() - started).toBeLessThan(500)
  expect(changes.apply(Text.of(lines)).toString()).toBe(to)
  let inserted = 0
  changes.iterChanges((_, __, ___, ____, text) => (inserted += text.length))
  expect(inserted).toBe(750 * 'entry abou'.length)
})
