export type Point = { x: number; y: number }

type Rect = Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom'>

const SLACK = 8

function side(point: Point, a: Point, b: Point): number {
  return (point.x - b.x) * (a.y - b.y) - (a.x - b.x) * (point.y - b.y)
}

function inTriangle(point: Point, a: Point, b: Point, c: Point): boolean {
  const sides = [side(point, a, b), side(point, b, c), side(point, c, a)]
  return !(sides.some((s) => s < 0) && sides.some((s) => s > 0))
}

export function isOnPathTo(rect: Rect, from: Point, point: Point): boolean {
  const left = rect.left - SLACK
  const top = rect.top - SLACK
  const right = rect.right + SLACK
  const bottom = rect.bottom + SLACK
  if (
    point.x >= left &&
    point.x <= right &&
    point.y >= top &&
    point.y <= bottom
  )
    return true
  const away = {
    x: from.x - (left + right) / 2,
    y: from.y - (top + bottom) / 2,
  }
  const distance = Math.hypot(away.x, away.y) || 1
  const start = {
    x: from.x + (away.x / distance) * SLACK,
    y: from.y + (away.y / distance) * SLACK,
  }
  const corners = [
    { x: left, y: top },
    { x: right, y: top },
    { x: right, y: bottom },
    { x: left, y: bottom },
  ]
  return corners.some((corner, index) =>
    inTriangle(point, start, corner, corners[(index + 1) % 4]),
  )
}
