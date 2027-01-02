export type ModelFormat = 'glb' | 'stl' | '3mf' | 'obj' | 'ply'

const STL_HEADER = 84
const STL_TRIANGLE = 50
const OBJ_VERTEX = /^[ \t]*v[ \t]+[-+.\d]/m

// By content, since an embed or a renamed file may not carry its extension.
export function modelFormat(bytes: ArrayBuffer): ModelFormat | null {
  const start = new TextDecoder('latin1').decode(bytes.slice(0, 512))
  if (start.startsWith('glTF')) return 'glb'
  if (start.startsWith('PK\x03\x04')) return '3mf'
  if (/^ply\s/.test(start)) return 'ply'
  if (/^\W*solid\b/.test(start) || isBinaryStl(bytes)) return 'stl'
  return OBJ_VERTEX.test(new TextDecoder().decode(bytes)) ? 'obj' : null
}

function isBinaryStl(bytes: ArrayBuffer) {
  if (bytes.byteLength < STL_HEADER) return false
  const triangles = new DataView(bytes).getUint32(STL_HEADER - 4, true)
  const length = STL_HEADER + triangles * STL_TRIANGLE
  return triangles > 0 && length <= bytes.byteLength
}
