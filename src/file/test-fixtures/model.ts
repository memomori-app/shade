const CORNERS = [
  [0, 0, 0],
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
]
const FACES = [
  [0, 2, 1],
  [0, 1, 3],
  [0, 3, 2],
  [1, 2, 3],
]

function padded(bytes: Uint8Array, fill: number) {
  const whole = new Uint8Array(Math.ceil(bytes.length / 4) * 4).fill(fill)
  whole.set(bytes)
  return whole
}

export function glb(json: object, body = new Uint8Array()): ArrayBuffer {
  const text = padded(new TextEncoder().encode(JSON.stringify(json)), 0x20)
  const binary = padded(body, 0)
  const file = new Uint8Array(28 + text.length + binary.length)
  const view = new DataView(file.buffer)
  const words = [0x46546c67, 2, file.length, text.length, 0x4e4f534a]
  words.forEach((word, index) => view.setUint32(index * 4, word, true))
  file.set(text, 20)
  view.setUint32(20 + text.length, binary.length, true)
  view.setUint32(24 + text.length, 0x004e4942, true)
  file.set(binary, 28 + text.length)
  return file.buffer
}

export function modelBytes({ animated = false } = {}): ArrayBuffer {
  const points = FACES.flat().flatMap((corner) => CORNERS[corner])
  const times = [0, 1]
  const moves = [0, 0, 0, 0, 1, 0]
  const body = new Float32Array([...points, ...times, ...moves])
  const pointBytes = points.length * 4
  return glb(
    {
      asset: { version: '2.0' },
      scene: 0,
      scenes: [{ nodes: [0] }],
      nodes: [{ mesh: 0 }],
      meshes: [{ primitives: [{ attributes: { POSITION: 0 }, material: 0 }] }],
      materials: [
        { pbrMetallicRoughness: { baseColorFactor: [1, 0.1, 0.1, 1] } },
      ],
      buffers: [{ byteLength: body.byteLength }],
      bufferViews: [
        { buffer: 0, byteLength: pointBytes },
        { buffer: 0, byteOffset: pointBytes, byteLength: 8 },
        { buffer: 0, byteOffset: pointBytes + 8, byteLength: 24 },
      ],
      accessors: [
        {
          bufferView: 0,
          componentType: 5126,
          count: points.length / 3,
          type: 'VEC3',
          min: [0, 0, 0],
          max: [1, 1, 1],
        },
        {
          bufferView: 1,
          componentType: 5126,
          count: 2,
          type: 'SCALAR',
          min: [0],
          max: [1],
        },
        { bufferView: 2, componentType: 5126, count: 2, type: 'VEC3' },
      ],
      ...(animated && {
        animations: [
          {
            samplers: [{ input: 1, output: 2 }],
            channels: [
              { sampler: 0, target: { node: 0, path: 'translation' } },
            ],
          },
        ],
      }),
    },
    new Uint8Array(body.buffer),
  )
}

export function modelUrl(options?: { animated?: boolean }): string {
  return URL.createObjectURL(
    new Blob([modelBytes(options)], { type: 'model/gltf-binary' }),
  )
}
