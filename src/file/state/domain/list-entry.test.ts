import { describe, expect, test } from 'vitest'
import {
  entryMeta,
  entryName,
  type ListEntry,
} from '@memomori-app/shade/file/state/domain/list-entry'

const file: ListEntry = {
  kind: 'file',
  id: '1',
  path: 'trips/kyoto.jpg',
  size: 2048,
  updatedAt: 1,
  deletedAt: null,
}
const directory: ListEntry = { ...file, kind: 'directory', path: 'trips' }

describe('entryName', () => {
  test('an entry without a name goes by its path', () => {
    expect(entryName(file)).toBe('trips/kyoto.jpg')
    expect(entryName({ ...file, name: 'kyoto.jpg' })).toBe('kyoto.jpg')
  })
})

describe('entryMeta', () => {
  test('a file shows its size', () => {
    expect(entryMeta(file)).toBe('2 KB')
  })

  test('a directory shows what it holds, and nothing while that is unknown', () => {
    expect(entryMeta({ ...directory, itemCount: 1 })).toBe('1 item')
    expect(entryMeta(directory)).toBe('')
  })

  test('a deleted directory nobody counted shows its size', () => {
    expect(entryMeta({ ...directory, deletedAt: 5 })).toBe('2 KB')
  })
})
