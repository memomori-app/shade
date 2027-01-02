import { strToU8, zipSync } from 'three/addons/libs/fflate.module.js'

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

export function obj({ color = '' } = {}): ArrayBuffer {
  const lines = [
    '# a board',
    ...CORNERS.map(([x, y]) => `v ${x} ${y} 0 ${color}`),
    ...TRIANGLES.map((triangle) => `f ${triangle.map((c) => c + 1).join(' ')}`),
  ]
  return encode(lines.join('\n')).buffer
}

export function ply({ faces = true } = {}): ArrayBuffer {
  const shown = faces ? TRIANGLES : []
  const lines = [
    'ply',
    'format ascii 1.0',
    `element vertex ${CORNERS.length}`,
    ...['x', 'y', 'z'].map((axis) => `property float ${axis}`),
    ...['red', 'green', 'blue'].map((color) => `property uchar ${color}`),
    `element face ${shown.length}`,
    'property list uchar int vertex_indices',
    'end_header',
    ...CORNERS.map(([x, y]) => `${x} ${y} 0 255 20 20`),
    ...shown.map((triangle) => `3 ${triangle.join(' ')}`),
  ]
  return encode(lines.join('\n') + '\n').buffer
}

export function threeMf(): ArrayBuffer {
  const vertices = CORNERS.map(([x, z]) => `<vertex x="${x}" y="0" z="${z}"/>`)
  const triangles = TRIANGLES.map(
    ([a, b, c]) => `<triangle v1="${a}" v2="${b}" v3="${c}"/>`,
  )
  return new Uint8Array(
    zipSync({
      '_rels/.rels': strToU8(
        '<Relationships><Relationship Target="/3D/3dmodel.model" Id="r" Type="t"/></Relationships>',
      ),
      '3D/3dmodel.model': strToU8(
        `<model><resources><basematerials id="2"><base name="red" displaycolor="#FF1414"/></basematerials><object id="1" pid="2" pindex="0"><mesh><vertices>${vertices.join('')}</vertices><triangles>${triangles.join('')}</triangles></mesh></object></resources><build><item objectid="1"/></build></model>`,
      ),
    }),
  ).buffer
}
