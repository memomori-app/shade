import { describe, expect, test } from 'vitest'
import { withDirectoryPrefix } from '@memomori-app/shade/file/utils/directory-prefix'

describe('withDirectoryPrefix', () => {
  test('returns the same File instance when there is no directory', () => {
    const file = new File(['x'], 'a.md', { type: 'text/markdown' })
    expect(withDirectoryPrefix(file)).toBe(file)
    expect(withDirectoryPrefix(file, '')).toBe(file)
  })

  test('rebuilds the File with a prefixed name, keeping type and mtime', () => {
    const file = new File(['hello'], 'a.md', {
      type: 'text/markdown',
      lastModified: 1_700_000_000_000,
    })
    const prefixed = withDirectoryPrefix(file, 'notes/2026')

    expect(prefixed).not.toBe(file)
    expect(prefixed.name).toBe('notes/2026/a.md')
    expect(prefixed.type).toBe('text/markdown')
    expect(prefixed.lastModified).toBe(1_700_000_000_000)
    expect(prefixed.size).toBe(file.size)
    expect(file.name).toBe('a.md')
  })
})
