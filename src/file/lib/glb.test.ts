import { expect, test } from 'vitest'
import { glbExtensions } from '@memomori-app/shade/file/lib/glb'
import { glb } from '@memomori-app/shade/file/test-fixtures/model'

test('a model names the extensions it needs, so only their decoders load', () => {
  const extensionsUsed = ['KHR_draco_mesh_compression']
  expect(glbExtensions(glb({ extensionsUsed }))).toEqual(
    new Set(extensionsUsed),
  )
  expect(glbExtensions(glb({}))).toEqual(new Set())
})

test.each([
  ['an empty file', new ArrayBuffer(0)],
  [
    'text with the name of a model',
    new TextEncoder().encode('# Notes about a chair, long enough to read')
      .buffer,
  ],
  ['a model cut off in its first chunk', glb({ asset: {} }).slice(0, 24)],
])('%s is not a model', (_, bytes) => {
  expect(glbExtensions(bytes as ArrayBuffer)).toBeNull()
})
