import { describe, test, expect, afterEach } from 'vitest'
import { blurhashDataUrl } from '@memomori-app/shade/core/lib/image-placeholder'

const HASH = 'LEHV6nWB2yk8pyo0adR*.7kCMdnj'

afterEach(() => {
  document.body.replaceChildren()
})

describe('blurhashDataUrl', () => {
  test('decodes the same hash once', () => {
    const first = blurhashDataUrl(HASH)
    expect(first).toContain('data:image/')
    expect(blurhashDataUrl(HASH)).toBe(first)
  })
})
