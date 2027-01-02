import { expect, test } from 'vitest'
import { modelFormat } from '@memomori-app/shade/file/lib/model-format'
import { modelBytes } from '@memomori-app/shade/file/test-fixtures/model'
import {
  binaryStl,
  obj,
  ply,
  textStl,
  threeMf,
} from '@memomori-app/shade/file/test-fixtures/model-files'

const textOf = (text: string) => new TextEncoder().encode(text).buffer

test.each([
  ['a GLB file', modelBytes(), 'glb'],
  ['a 3MF file', threeMf(), '3mf'],
  ['an OBJ file', obj(), 'obj'],
  ['a PLY file', ply(), 'ply'],
  ['an STL file in text', textStl(), 'stl'],
  ['a binary STL file', binaryStl(), 'stl'],
  ['a binary STL file that calls itself solid', binaryStl('solid'), 'stl'],
  ['a binary STL file with more after it', binaryStl('made by', 7), 'stl'],
  ['a binary STL file that was cut off', binaryStl().slice(0, 120), null],
  ['words', textOf('very v. good, not a model at all'.repeat(9)), null],
  ['nothing', new ArrayBuffer(0), null],
])('%s', (_name, bytes, format) => {
  expect(modelFormat(bytes)).toBe(format)
})
