const MAGIC = 0x46546c67
const JSON_CHUNK = 0x4e4f534a
const JSON_START = 20

export function glbExtensions(bytes: ArrayBuffer): Set<string> | null {
  if (bytes.byteLength < JSON_START) return null
  const header = new DataView(bytes)
  const length = header.getUint32(12, true)
  if (
    header.getUint32(0, true) !== MAGIC ||
    header.getUint32(16, true) !== JSON_CHUNK ||
    JSON_START + length > bytes.byteLength
  )
    return null
  try {
    const text = new TextDecoder().decode(
      new Uint8Array(bytes, JSON_START, length),
    )
    const { extensionsUsed } = JSON.parse(text) as { extensionsUsed?: unknown }
    return new Set(Array.isArray(extensionsUsed) ? extensionsUsed : [])
  } catch {
    return null
  }
}
