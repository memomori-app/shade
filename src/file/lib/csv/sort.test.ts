import { expect, test } from 'vitest'
import { sortRows } from '@memomori-app/shade/file/lib/csv/sort'

const sorted = (values: string[], direction: 'asc' | 'desc' = 'asc') => {
  const rows = [['header'], ...values.map((value) => [value])]
  return sortRows(rows, 0, direction).map((row) => rows[row]![0])
}

test.each([
  ['decimals', ['0.125', '0.25', '0.5', '10']],
  ['negative numbers', ['-10', '-5.5', '0', '3']],
  ['thousands separators', ['45', '300', '1,200', '1,000,000']],
  ['money', ['-$52.80', '$-3', '$45', '$300', '$1,200']],
  ['money with the sign after it', ['980円', '3,900円', '19,800円']],
  ['percentages', ['-2%', '4.5%', '27%', '118%']],
  ['dates', ['2026-09-12', '2026-10-01', '2027-01-02']],
  ['text with numbers in it', ['Week 2', 'Week 10']],
])('sorts %s by value', (_, values) => {
  expect(sorted(values.toReversed())).toEqual(values)
  expect(sorted(values, 'desc')).toEqual(values.toReversed())
})

test('puts numbers before text and blank cells last, whichever way it sorts', () => {
  expect(sorted(['n/a', '', '12', '-3'])).toEqual(['-3', '12', 'n/a', ''])
  expect(sorted(['n/a', '', '12', '-3'], 'desc')).toEqual([
    'n/a',
    '12',
    '-3',
    '',
  ])
})
