const CORNERS = [
  [0, 0],
  [1, 0],
  [1, 5],
  [0, 5],
]
const TRIANGLES = [
  [0, 1, 2],
  [0, 2, 3],
]

const encode = (text: string) => new TextEncoder().encode(text)

export function textStl(): ArrayBuffer {
  const lines = [
    'solid board',
    ...TRIANGLES.flatMap((triangle) => [
      'facet normal 0 0 0',
      'outer loop',
      ...triangle.map((corner) => {
        const [x, z] = CORNERS[corner]
        return `vertex ${x} 0 ${z}`
      }),
      'endloop',
      'endfacet',
    ]),
    'endsolid board',
  ]
  return encode(lines.join('\n')).buffer
}

export function binaryStl(header = '', extra = 0): ArrayBuffer {
  const bytes = new ArrayBuffer(84 + TRIANGLES.length * 50 + extra)
  new Uint8Array(bytes).set(encode(header))
  const view = new DataView(bytes)
  view.setUint32(80, TRIANGLES.length, true)
  TRIANGLES.forEach((triangle, index) =>
    triangle.forEach((corner, place) => {
      const [x, z] = CORNERS[corner]
      const at = 84 + index * 50 + 12 + place * 12
      view.setFloat32(at, x, true)
      view.setFloat32(at + 8, z, true)
    }),
  )
  return bytes
}
