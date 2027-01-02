import { expect, test } from 'vitest'
import {
  linkedParts,
  plainText,
} from '@memomori-app/shade/file/lib/calendar/plain-text'

const linksIn = (text: string) =>
  linkedParts(text).flatMap(({ href }) => href ?? [])

test.each([
  ['https://en.wikipedia.org/wiki/Mercury_(planet)'],
  ['https://example.com/a_(b)_(c)'],
  ['http://[::1]:8080/a'],
])('a link keeps its own brackets: %s', (url) => {
  expect(linksIn(`See ${url}, then reply.`)).toEqual([url])
  expect(linksIn(`(see ${url})`)).toEqual([url])
})

test.each(['https://.', 'https://)', 'http://'])(
  '%s has no host, so it is no link',
  (text) => {
    expect(linkedParts(text)).toEqual([{ text }])
  },
)

test('a tag written over two lines stays a tag', () => {
  expect(
    plainText('<a\nhref="https://example.com/a">Photos</a>\nBring two'),
  ).toBe('Photos (https://example.com/a)\nBring two')
})
