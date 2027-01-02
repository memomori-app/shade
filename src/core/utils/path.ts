export const VIDEO_EXTENSIONS = new Set([
  '.mp4',
  '.mov',
  '.webm',
  '.mkv',
  '.avi',
  '.m4v',
  '.ogv',
])

export const MODEL_EXTENSIONS = new Set([
  '.glb',
  '.stl',
  '.3mf',
  '.obj',
  '.ply',
])

export const IMAGE_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.svg',
  '.bmp',
  '.ico',
  '.avif',
  '.heic',
  '.heif',
  '.tiff',
  '.tif',
])

export function getBaseName(fileName: string): string {
  return fileName.split('/').pop() ?? fileName
}

export function getExtension(fileName: string): string {
  const base = getBaseName(fileName)
  const lastDot = base.lastIndexOf('.')
  return lastDot > 0 ? base.slice(lastDot) : ''
}

export function extensionOf(fileName: string): string {
  return getExtension(fileName).slice(1).toLowerCase()
}

export function stripExtension(fileName: string): string {
  const lastDot = fileName.lastIndexOf('.')
  return lastDot > 0 ? fileName.slice(0, lastDot) : fileName
}

export function withExtension(name: string, extension: string): string {
  return name.toLowerCase().endsWith(extension.toLowerCase())
    ? name
    : name + extension
}

export function getLinkDisplayName(path: string): string {
  return stripExtension(getBaseName(path))
}

export function shortDirectory(directory: string): string {
  const segments = directory.split('/')
  return segments.length > 2 ? `…/${segments.slice(-2).join('/')}` : directory
}

export function prefixFileName(fileName: string, directoryPath?: string) {
  if (!directoryPath) return fileName
  return `${directoryPath}/${fileName}`
}

export function parentDirectoryPath(path: string): string | null {
  return path.split('/').slice(0, -1).join('/') || null
}

export function renamePath(path: string, name: string): string {
  return prefixFileName(name, parentDirectoryPath(path) ?? undefined)
}

function resolveSegments(
  directoryPath: string | null,
  ref: string,
): { path: string; escaped: boolean } {
  const base =
    ref.startsWith('/') || !directoryPath ? [] : directoryPath.split('/')
  let escaped = false
  for (const segment of ref.replace(/^\//, '').split('/')) {
    if (segment === '' || segment === '.') continue
    if (segment === '..') {
      if (base.length === 0) escaped = true
      else base.pop()
    } else base.push(segment)
  }
  return { path: base.join('/').normalize('NFC'), escaped }
}

export function resolveDocumentPath(
  directoryPath: string | null,
  ref: string,
): string {
  return resolveSegments(directoryPath, ref).path
}

export function resolveContainedPath(
  directoryPath: string | null,
  ref: string,
): string | null {
  if (ref.split('/').includes('')) return null
  const { path, escaped } = resolveSegments(directoryPath, ref)
  return escaped ? null : path
}

export function relativeDocumentPath(
  directoryPath: string | null,
  path: string,
): string {
  if (!directoryPath) return path
  return path.startsWith(`${directoryPath}/`)
    ? path.slice(directoryPath.length + 1)
    : `/${path}`
}
