import { decode } from 'blurhash'
import { boundedCache } from '@memomori-app/shade/core/utils/bounded-cache'

// Blurhash carries a few DCT components; a larger canvas is the same blur in more bytes.
const DECODE_SIZE = 32

const dataUrls = boundedCache<string | null>(256)

function renderBlurhash(hash: string): string | null {
  const canvas = document.createElement('canvas')
  canvas.width = DECODE_SIZE
  canvas.height = DECODE_SIZE
  const context = canvas.getContext('2d')
  if (!context) return null
  const image = context.createImageData(DECODE_SIZE, DECODE_SIZE)
  image.data.set(decode(hash, DECODE_SIZE, DECODE_SIZE))
  context.putImageData(image, 0, 0)
  const url = canvas.toDataURL()
  return url?.startsWith('data:image/') ? url : null
}

export function blurhashDataUrl(hash: string): string | null {
  const cached = dataUrls.get(hash)
  if (cached !== undefined) return cached
  let url: string | null = null
  try {
    url = renderBlurhash(hash)
  } catch (e) {
    console.warn('Failed to decode blurhash', e)
  }
  dataUrls.set(hash, url)
  return url
}
