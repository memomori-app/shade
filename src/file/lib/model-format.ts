export type ModelFormat = 'glb' | 'stl' | '3mf'

const STL_HEADER = 84
const STL_TRIANGLE = 50

// By content, since an embed or a renamed file may not carry its extension.
export function modelFormat(bytes: ArrayBuffer): ModelFormat | null {
  const start = new TextDecoder('latin1').decode(bytes.slice(0, 512))
  if (start.startsWith('glTF')) return 'glb'
  if (start.startsWith('PK\x03\x04')) return '3mf'
  if (/^\W*solid\b/.test(start)) return 'stl'
  if (bytes.byteLength < STL_HEADER) return null
  const triangles = new DataView(bytes).getUint32(STL_HEADER - 4, true)
  const length = STL_HEADER + triangles * STL_TRIANGLE
  return triangles > 0 && length <= bytes.byteLength ? 'stl' : null
}
