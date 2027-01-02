import type { Box } from '@memomori-app/shade/file/lib/canvas/canvas'

export type Size = { width: number; height: number }
export type Camera = { x: number; y: number; scale: number }

const MAX_SCALE = 4
const MIN_SCALE = 0.1
const LABEL_ROOM = 32

export function fitCamera(bounds: Box, view: Size): Camera {
  const edge = Math.min(40, view.width / 16, view.height / 16)
  const top = bounds.y - LABEL_ROOM
  const height = bounds.height + LABEL_ROOM
  const scale = Math.min(
    1,
    (view.width - edge * 2) / bounds.width,
    (view.height - edge * 2) / height,
  )
  return {
    scale,
    x: (view.width - bounds.width * scale) / 2 - bounds.x * scale,
    y: (view.height - height * scale) / 2 - top * scale,
  }
}

export function zoomCamera(
  { x, y, scale }: Camera,
  by: number,
  at: { x: number; y: number },
  fitted: number,
): Camera {
  const next = Math.min(
    MAX_SCALE,
    Math.max(Math.min(MIN_SCALE, fitted), scale * by),
  )
  const change = next / scale
  return {
    scale: next,
    x: at.x - (at.x - x) * change,
    y: at.y - (at.y - y) * change,
  }
}

export function seenThrough({ x, y, scale }: Camera, view: Size): Box {
  return {
    x: -x / scale,
    y: -y / scale,
    width: view.width / scale,
    height: view.height / scale,
  }
}

export function grow({ x, y, width, height }: Box, by: number): Box {
  return {
    x: x - width * by,
    y: y - height * by,
    width: width * (1 + by * 2),
    height: height * (1 + by * 2),
  }
}

export function touches(a: Box, b: Box): boolean {
  return (
    a.x <= b.x + b.width &&
    b.x <= a.x + a.width &&
    a.y <= b.y + b.height &&
    b.y <= a.y + a.height
  )
}

export function holds(outer: Box, inner: Box): boolean {
  return (
    outer.x <= inner.x &&
    outer.y <= inner.y &&
    outer.x + outer.width >= inner.x + inner.width &&
    outer.y + outer.height >= inner.y + inner.height
  )
}
