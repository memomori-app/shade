import { expect, test } from 'vitest'
import {
  uploadsIn,
  uploadText,
  type UploadEntry,
} from '@memomori-app/shade/file/state/domain/upload'

let id = 0
const upload = (
  fileName: string,
  loaded: number,
  status: UploadEntry['status'] = 'uploading',
): UploadEntry => ({
  id: id++,
  fileName,
  size: 100,
  loaded,
  status,
  error: null,
})

test('files in the directory get their own row and nested ones share their folder’s', () => {
  const rows = uploadsIn(
    [
      upload('house/a.jpg', 36),
      upload('house/photos/b.jpg', 0),
      upload('house/photos/deep/c.jpg', 50),
      upload('housekeeping.md', 10),
      upload('house/done.md', 100, 'completed'),
    ],
    'house',
  )

  expect([...rows]).toEqual([
    ['house/a.jpg', { percent: 36 }],
    ['house/photos', { percent: 25, count: 2 }],
  ])
})

test('an empty file counts as not started instead of dividing by zero', () => {
  expect(uploadsIn([{ ...upload('a', 0), size: 0 }], '').get('a')).toEqual({
    percent: 0,
  })
})

test('the text names the files a folder is taking', () => {
  expect(uploadText({ percent: 36 })).toBe('Uploading · 36%')
  expect(uploadText({ percent: 50, count: 1 })).toBe('Uploading 1 file · 50%')
  expect(uploadText({ percent: 50, count: 2 })).toBe('Uploading 2 files · 50%')
})
