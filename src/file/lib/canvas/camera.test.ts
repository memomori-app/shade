import { expect, test } from 'vitest'
import {
  fitCamera,
  seenThrough,
  zoomCamera,
} from '@memomori-app/shade/file/lib/canvas/camera'

const view = { width: 800, height: 600 }

test('zooming holds the point under the pointer', () => {
  const at = { x: 300, y: 120 }
  const camera = { x: -40, y: 25, scale: 0.5 }
  const under = ({ x, y, scale }: typeof camera) => [
    (at.x - x) / scale,
    (at.y - y) / scale,
  ]
  const zoomed = zoomCamera(camera, 1.5, at, 0.5)
  expect(zoomed.scale).toBe(0.75)
  expect(under(zoomed)).toEqual(under(camera))
})

test('a canvas wider than the smallest zoom can still be seen whole', () => {
  const bounds = { x: -50_000, y: 0, width: 100_000, height: 100 }
  const fitted = fitCamera(bounds, view)
  const seen = seenThrough(fitted, view)
  expect(seen.x).toBeLessThan(bounds.x)
  expect(seen.x + seen.width).toBeGreaterThan(bounds.x + bounds.width)

  const zoomedOut = zoomCamera(fitted, 0.5, { x: 0, y: 0 }, fitted.scale)
  expect(zoomedOut.scale).toBe(fitted.scale)
})
