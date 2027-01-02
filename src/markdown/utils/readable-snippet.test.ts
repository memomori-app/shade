import { describe, expect, test } from 'vitest'
import { readableSnippet } from '@memomori-app/shade/markdown/utils/readable-snippet'

describe('readableSnippet', () => {
  test.each([
    ['[[Plants]]', 'Plants'],
    ['![[garden/Plants.md]]', 'Plants'],
    ['[[Plants|my plants]]', 'my plants'],
    ['[[Plants#Watering]]', 'Plants > Watering'],
    ['[the note](notes/plants.md)', 'the note'],
    ['![](<pics/fern photo.png>)', 'fern photo'],
    ['one\n::: grid gap="large"\n:::\ntwo', 'one\n\n\ntwo'],
    ['see **[[a]]** and `code`', 'see a and code'],
  ])('%s reads as %s', (raw, readable) => {
    expect(readableSnippet(raw)).toBe(readable)
  })

  test('syntax the server cut in half stays as written', () => {
    expect(readableSnippet('…ted [[Pla')).toBe('…ted [[Pla')
  })
})
