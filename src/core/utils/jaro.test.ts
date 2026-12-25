import { describe, expect, test } from 'vitest'
import { jaroSimilarity } from '@memomori-app/shade/core/utils/jaro'

describe('jaroSimilarity', () => {
  test('is 1 for identical strings and 0 when either side is empty', () => {
    expect(jaroSimilarity('abc', 'abc')).toBe(1)
    expect(jaroSimilarity('', '')).toBe(1)
    expect(jaroSimilarity('abc', '')).toBe(0)
    expect(jaroSimilarity('', 'abc')).toBe(0)
  })

  test('matches the reference values for transposed strings', () => {
    expect(jaroSimilarity('martha', 'marhta')).toBeCloseTo(0.944444, 5)
    expect(jaroSimilarity('dixon', 'dicksonx')).toBeCloseTo(0.766666, 5)
    expect(jaroSimilarity('crate', 'trace')).toBeCloseTo(0.733333, 5)
  })

  test('is 0 when nothing matches inside the window', () => {
    expect(jaroSimilarity('abc', 'xyz')).toBe(0)
    // the match window is floor(max/2) - 1, so very short strings can only
    // score by being equal: "ab" and "ba" have no in-window match at all
    expect(jaroSimilarity('ab', 'ba')).toBe(0)
    expect(jaroSimilarity('a', 'b')).toBe(0)
  })

  test('is symmetric', () => {
    expect(jaroSimilarity('marginalia', 'marginlia')).toBeCloseTo(
      jaroSimilarity('marginlia', 'marginalia'),
      10,
    )
  })
})
