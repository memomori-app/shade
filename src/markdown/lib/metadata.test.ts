import { describe, expect, test } from 'vitest'
import { parseMetadata } from '@memomori-app/shade/markdown/lib/metadata'

describe('parseMetadata', () => {
  test('reads a mapping in the order it was written', () => {
    expect(parseMetadata('b: one\na: two')).toEqual([
      { key: 'b', value: { kind: 'text', text: 'one' } },
      { key: 'a', value: { kind: 'text', text: 'two' } },
    ])
  })

  test('classifies scalars by what they are', () => {
    expect(parseMetadata('n: 3\nflag: true\nword: draft')).toEqual([
      { key: 'n', value: { kind: 'number', text: '3' } },
      { key: 'flag', value: { kind: 'flag', value: true } },
      { key: 'word', value: { kind: 'text', text: 'draft' } },
    ])
  })

  test('formats a date from its digits, keeping the written form', () => {
    expect(parseMetadata('date: 2026-03-27')).toEqual([
      {
        key: 'date',
        value: { kind: 'date', text: 'Mar 27, 2026', source: '2026-03-27' },
      },
    ])
  })

  test('shows the time a timestamp carries without shifting the zone', () => {
    expect(parseMetadata('captured: 2026-03-27T07:18:26.922Z')).toEqual([
      {
        key: 'captured',
        value: {
          kind: 'date',
          text: 'Mar 27, 2026 · 07:18',
          source: '2026-03-27T07:18:26.922Z',
        },
      },
    ])
  })

  test('a date-shaped string that names no day stays text', () => {
    expect(parseMetadata('date: 2026-13-99')).toEqual([
      { key: 'date', value: { kind: 'text', text: '2026-13-99' } },
    ])
  })

  test('a url is labelled by where it goes, not by its protocol', () => {
    expect(parseMetadata('source: https://www.example.com/a/b/')).toEqual([
      {
        key: 'source',
        value: {
          kind: 'link',
          href: 'https://www.example.com/a/b/',
          label: 'example.com/a/b',
        },
      },
    ])
  })

  test('a non-http url is text, so a mailto or a javascript: is never a link', () => {
    expect(parseMetadata('a: mailto:x@example.com')).toEqual([
      { key: 'a', value: { kind: 'text', text: 'mailto:x@example.com' } },
    ])
  })

  test('a list of short strings is a tag row', () => {
    expect(parseMetadata('tags: [ai, claude]')).toEqual([
      { key: 'tags', value: { kind: 'tags', tags: ['ai', 'claude'] } },
    ])
  })

  test('a list holding anything else keeps one item per line', () => {
    const fields = parseMetadata('refs:\n  - https://example.com\n  - a note')
    expect(fields).toEqual([
      {
        key: 'refs',
        value: {
          kind: 'items',
          items: [
            {
              kind: 'link',
              href: 'https://example.com',
              label: 'example.com',
            },
            { kind: 'text', text: 'a note' },
          ],
        },
      },
    ])
  })

  test('a nested mapping becomes a nested field list', () => {
    expect(parseMetadata('metadata:\n  type: user')).toEqual([
      {
        key: 'metadata',
        value: {
          kind: 'fields',
          fields: [{ key: 'type', value: { kind: 'text', text: 'user' } }],
        },
      },
    ])
  })

  test('drops keys the author left blank, however deep the blank is', () => {
    expect(parseMetadata('aliases: []\nnote:\nempty: "  "\nkept: x')).toEqual([
      { key: 'kept', value: { kind: 'text', text: 'x' } },
    ])
    expect(parseMetadata('a:\n  - null\n  -\nb: 1')).toEqual([
      { key: 'b', value: { kind: 'number', text: '1' } },
    ])
    expect(parseMetadata('a:\n  b:\n  c:\nd: 1')).toEqual([
      { key: 'd', value: { kind: 'number', text: '1' } },
    ])
  })

  test('lays out three levels of indent, then quotes what is deeper', () => {
    const laidOut = parseMetadata('a:\n  b:\n    c:\n      d: 1')
    expect(laidOut?.[0]?.value).toEqual({
      kind: 'fields',
      fields: [
        {
          key: 'b',
          value: {
            kind: 'fields',
            fields: [
              {
                key: 'c',
                value: {
                  kind: 'fields',
                  fields: [{ key: 'd', value: { kind: 'number', text: '1' } }],
                },
              },
            ],
          },
        },
      ],
    })

    const quoted = parseMetadata('a:\n  b:\n    c:\n      d:\n        e: 1')
    expect(quoted?.[0]?.value).toMatchObject({
      kind: 'fields',
      fields: [
        {
          key: 'b',
          value: {
            kind: 'fields',
            fields: [
              {
                key: 'c',
                value: {
                  kind: 'fields',
                  fields: [
                    { key: 'd', value: { kind: 'raw', text: '{"e":1}' } },
                  ],
                },
              },
            ],
          },
        },
      ],
    })
  })

  test('a non-string key still names its row', () => {
    expect(parseMetadata('2026: a year')).toEqual([
      { key: '2026', value: { kind: 'text', text: 'a year' } },
    ])
  })

  test('returns null for a block that is not a mapping this can lay out', () => {
    expect(parseMetadata('')).toBe(null)
    expect(parseMetadata('just a scalar')).toBe(null)
    expect(parseMetadata('- a\n- b')).toBe(null)
    expect(parseMetadata('a: [unclosed')).toBe(null)
    expect(parseMetadata('a: 1\na: 2')).toBe(null)
  })

  test('returns no fields for a mapping that says nothing', () => {
    expect(parseMetadata('a:\nb:')).toEqual([])
  })
})
