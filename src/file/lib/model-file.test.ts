import { afterEach, expect, test, vi } from 'vitest'
import { Mesh, type MeshStandardMaterial } from 'three'
import { readModel } from '@memomori-app/shade/file/lib/model-file'
import { glb } from '@memomori-app/shade/file/test-fixtures/model'

const corners = new Uint8Array(
  new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]).buffer,
)
const dataOf = (type: string, bytes: Uint8Array) =>
  `data:${type};base64,${btoa(String.fromCharCode(...bytes))}`

function triangle({
  buffer,
  image,
}: {
  buffer?: string
  image?: string
} = {}) {
  return glb(
    {
      asset: { version: '2.0' },
      scene: 0,
      scenes: [{ nodes: [0] }],
      nodes: [{ mesh: 0 }],
      meshes: [{ primitives: [{ attributes: { POSITION: 0 }, material: 0 }] }],
      materials: [{ pbrMetallicRoughness: { baseColorTexture: { index: 0 } } }],
      textures: [{ source: 0 }],
      images: [{ uri: image }],
      buffers: [{ byteLength: corners.length, uri: buffer }],
      bufferViews: [{ buffer: 0, byteLength: corners.length }],
      accessors: [
        { bufferView: 0, componentType: 5126, count: 3, type: 'VEC3' },
      ],
    },
    buffer ? undefined : corners,
  )
}

function pictureIn(scene: Awaited<ReturnType<typeof readModel>>['scene']) {
  let picture: unknown
  scene.traverse((part) => {
    if (part instanceof Mesh)
      picture = (part.material as MeshStandardMaterial).map?.image
  })
  return picture
}

afterEach(() => vi.restoreAllMocks())

test('a GLB file can open no address, of this site or another', async () => {
  const fetched = vi.spyOn(globalThis, 'fetch')

  for (const uri of [
    '/api/files',
    'api/files',
    '//example.com/a.png',
    'https://example.com/a.png',
  ]) {
    expect(pictureIn((await readModel(triangle({ image: uri }))).scene)).toBe(
      undefined,
    )
    await expect(readModel(triangle({ buffer: uri }))).rejects.toThrow()
  }
  expect(fetched).not.toHaveBeenCalled()
})

test('a GLB file shows the parts it holds as data: addresses', async () => {
  const canvas = new OffscreenCanvas(4, 2)
  canvas.getContext('2d')!.fillRect(0, 0, 4, 2)
  const png = new Uint8Array(await (await canvas.convertToBlob()).arrayBuffer())
  const fetched = vi.spyOn(globalThis, 'fetch')

  const { scene } = await readModel(
    triangle({
      buffer: dataOf('application/octet-stream', corners),
      image: dataOf('image/png', png),
    }),
  )

  expect(pictureIn(scene)).toMatchObject({ width: 4, height: 2 })
  for (const [request] of fetched.mock.calls)
    expect(new Request(request).url).toMatch(/^blob:/)
})
