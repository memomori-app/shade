import { describe, expect, test } from 'vitest'
import {
  extensionOf,
  getBaseName,
  getExtension,
  getLinkDisplayName,
  parentDirectoryPath,
  prefixFileName,
  relativeDocumentPath,
  renamePath,
  resolveDocumentPath,
  resolveContainedPath,
  shortDirectory,
} from '@memomori-app/shade/core/utils/path'

describe('prefixFileName', () => {
  test('joins the directory path with a slash', () => {
    expect(prefixFileName('a.md', 'notes/2026')).toBe('notes/2026/a.md')
  })

  test('returns the bare name at the root', () => {
    expect(prefixFileName('a.md')).toBe('a.md')
    // the empty string is root, not a directory named ""
    expect(prefixFileName('a.md', '')).toBe('a.md')
  })
})

describe('parentDirectoryPath', () => {
  test('drops the last segment', () => {
    expect(parentDirectoryPath('a/b/c')).toBe('a/b')
    expect(parentDirectoryPath('a/b')).toBe('a')
  })

  test('returns null at the root', () => {
    expect(parentDirectoryPath('a')).toBe(null)
    expect(parentDirectoryPath('')).toBe(null)
  })

  test('treats a trailing slash as an empty last segment', () => {
    expect(parentDirectoryPath('a/b/')).toBe('a/b')
  })
})

describe('renamePath', () => {
  test('replaces the last segment and keeps the directory the row lives in', () => {
    expect(renamePath('trips/kyoto/notes.md', 'plan.md')).toBe(
      'trips/kyoto/plan.md',
    )
  })

  test('a file at the root is renamed to the bare name', () => {
    expect(renamePath('notes.md', 'plan.md')).toBe('plan.md')
  })
})

describe('resolveDocumentPath', () => {
  test('reads a bare path from the document own directory', () => {
    expect(resolveDocumentPath('trips/kyoto', 'images/tux.png')).toBe(
      'trips/kyoto/images/tux.png',
    )
    expect(resolveDocumentPath(null, 'images/tux.png')).toBe('images/tux.png')
  })

  test('climbs with .. and stays put on .', () => {
    expect(resolveDocumentPath('trips/kyoto', '../tux.png')).toBe(
      'trips/tux.png',
    )
    expect(resolveDocumentPath('trips/kyoto', '../../tux.png')).toBe('tux.png')
    expect(resolveDocumentPath('trips/kyoto', './tux.png')).toBe(
      'trips/kyoto/tux.png',
    )
  })

  test('a leading slash starts at the root', () => {
    expect(resolveDocumentPath('trips/kyoto', '/tux.png')).toBe('tux.png')
    expect(resolveDocumentPath('trips/kyoto', '/a/tux.png')).toBe('a/tux.png')
  })

  test('climbing past the root stops there rather than escaping', () => {
    expect(resolveDocumentPath('trips', '../../../tux.png')).toBe('tux.png')
  })

  // Both resolvers walk the same segments now, so neither can hand the index a
  // decomposed name the folded paths in it will never match.
  test('normalises the path it returns to NFC', () => {
    expect(resolveDocumentPath(null, 'cafe\u0301/tux.png')).toBe(
      'caf\u00e9/tux.png'.normalize('NFC'),
    )
  })
})

describe('resolveContainedPath', () => {
  test('walks the same segments as a document path', () => {
    expect(resolveContainedPath('trips/kyoto', '../notes.md')).toBe(
      'trips/notes.md',
    )
    expect(resolveContainedPath(null, 'notes.md')).toBe('notes.md')
    expect(resolveContainedPath('trips/kyoto', './tux.png')).toBe(
      'trips/kyoto/tux.png',
    )
  })

  test('a climb out of the root names nothing', () => {
    expect(resolveContainedPath('trips', '../../notes.md')).toBeNull()
    expect(resolveContainedPath(null, '../notes.md')).toBeNull()
  })

  test('an empty segment is not a segment', () => {
    expect(resolveContainedPath(null, '/notes.md')).toBeNull()
    expect(resolveContainedPath(null, '//notes.md')).toBeNull()
  })

  test('normalises the path it returns to NFC', () => {
    expect(resolveContainedPath(null, 'cafe\u0301/tux.png')).toBe(
      'caf\u00e9/tux.png'.normalize('NFC'),
    )
  })
})

describe('relativeDocumentPath', () => {
  test('names a file under the document directory from there', () => {
    expect(relativeDocumentPath('trips/kyoto', 'trips/kyoto/tux.png')).toBe(
      'tux.png',
    )
  })

  test('names anything else from the root', () => {
    expect(relativeDocumentPath('trips/kyoto', 'inbox/tux.png')).toBe(
      '/inbox/tux.png',
    )
    // a sibling directory is not a prefix match, even where the name is
    expect(relativeDocumentPath('trips/kyo', 'trips/kyoto/tux.png')).toBe(
      '/trips/kyoto/tux.png',
    )
  })

  test('a document at the root names files as they are', () => {
    expect(relativeDocumentPath(null, 'trips/kyoto/tux.png')).toBe(
      'trips/kyoto/tux.png',
    )
  })

  test('round-trips with resolveDocumentPath', () => {
    for (const dir of [null, 'trips', 'trips/kyoto']) {
      for (const path of ['tux.png', 'trips/tux.png', 'trips/kyoto/tux.png']) {
        expect(resolveDocumentPath(dir, relativeDocumentPath(dir, path))).toBe(
          path,
        )
      }
    }
  })
})

describe('display file names', () => {
  test.each(['notes.md', 'drawing.excalidraw', 'archive.txt'])(
    'keeps the extension in %s',
    (fileName) => {
      expect(getBaseName(fileName)).toBe(fileName)
    },
  )

  test('keeps the extension while dropping directories from a display name', () => {
    expect(getBaseName('projects/notes.md')).toBe('notes.md')
  })
})

describe('link display names', () => {
  test.each([
    ['notes.md', 'notes'],
    ['projects/notes.md', 'notes'],
    ['Images/photo.png', 'photo'],
    ['drawing.excalidraw', 'drawing'],
    ['notes', 'notes'],
  ])('reads %s as %s', (path, expected) => {
    expect(getLinkDisplayName(path)).toBe(expected)
  })

  test('a name that is only an extension is left alone', () => {
    expect(getLinkDisplayName('.md')).toBe('.md')
  })
})

describe('extensions', () => {
  test('getExtension keeps the dot and the case', () => {
    expect(getExtension('notes/Photo.JPG')).toBe('.JPG')
  })

  test('extensionOf lowercases and drops the dot', () => {
    expect(extensionOf('notes/Photo.JPG')).toBe('jpg')
  })

  test('a dot in a directory name is not an extension', () => {
    expect(extensionOf('v1.2/Makefile')).toBe('')
  })

  test('a leading dot names a hidden file, not an extension', () => {
    expect(extensionOf('.env')).toBe('')
  })
})

describe('shortDirectory', () => {
  test('keeps the last two folders of a deep path', () => {
    expect(shortDirectory('notes')).toBe('notes')
    expect(shortDirectory('notes/2026')).toBe('notes/2026')
    expect(shortDirectory('notes/2026/side/projects')).toBe('…/side/projects')
  })
})
