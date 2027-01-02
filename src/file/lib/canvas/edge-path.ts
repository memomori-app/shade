import {
  around,
  type Box,
  type Canvas,
  type CanvasEdge,
  type Side,
} from '@memomori-app/shade/file/lib/canvas/canvas'

type Point = { x: number; y: number }

type EdgePath = {
  line: string
  arrows: string[]
  middle: Point
  box: Box
}

export type DrawnEdge = CanvasEdge & EdgePath

const ARROW = 14
const MIN_BEND = 40
const MAX_BEND = 240

const OUTWARD: Record<Side, Point> = {
  top: { x: 0, y: -1 },
  right: { x: 1, y: 0 },
  bottom: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
}

const center = ({ x, y, width, height }: Box): Point => ({
  x: x + width / 2,
  y: y + height / 2,
})

const moved = ({ x, y }: Point, { x: dx, y: dy }: Point, by: number) => ({
  x: x + dx * by,
  y: y + dy * by,
})

function facingSide(box: Box, other: Box): Side {
  const from = center(box)
  const to = center(other)
  const across = (to.x - from.x) / (box.width + other.width)
  const down = (to.y - from.y) / (box.height + other.height)
  if (Math.abs(across) > Math.abs(down)) return across > 0 ? 'right' : 'left'
  return down > 0 ? 'bottom' : 'top'
}

function middleOf(box: Box, side: Side): Point {
  const out = OUTWARD[side]
  const { x, y } = center(box)
  return {
    x: x + (out.x * box.width) / 2,
    y: y + (out.y * box.height) / 2,
  }
}

const at = ({ x, y }: Point) => `${round(x)} ${round(y)}`
const round = (value: number) => Math.round(value * 10) / 10

function arrow(tip: Point, out: Point): string {
  const base = moved(tip, out, ARROW)
  const aside = { x: -out.y, y: out.x }
  return `M${at(tip)}L${at(moved(base, aside, ARROW / 2))}L${at(moved(base, aside, -ARROW / 2))}Z`
}

export function edgePath(edge: CanvasEdge): EdgePath {
  const fromSide = edge.fromSide ?? facingSide(edge.from, edge.to)
  const toSide = edge.toSide ?? facingSide(edge.to, edge.from)
  const fromOut = OUTWARD[fromSide]
  const toOut = OUTWARD[toSide]
  const fromTip = middleOf(edge.from, fromSide)
  const toTip = middleOf(edge.to, toSide)
  const start = edge.fromArrow ? moved(fromTip, fromOut, ARROW) : fromTip
  const end = edge.toArrow ? moved(toTip, toOut, ARROW) : toTip

  const bend = Math.min(
    MAX_BEND,
    Math.max(MIN_BEND, Math.hypot(end.x - start.x, end.y - start.y) / 2),
  )
  const first = moved(start, fromOut, bend)
  const second = moved(end, toOut, bend)
  const arrows: string[] = []
  if (edge.fromArrow) arrows.push(arrow(fromTip, fromOut))
  if (edge.toArrow) arrows.push(arrow(toTip, toOut))

  return {
    line: `M${at(start)}C${at(first)} ${at(second)} ${at(end)}`,
    arrows,
    middle: {
      x: (start.x + 3 * first.x + 3 * second.x + end.x) / 8,
      y: (start.y + 3 * first.y + 3 * second.y + end.y) / 8,
    },
    box: around(
      [fromTip, first, second, toTip].map((point) => ({
        ...point,
        width: 0,
        height: 0,
      })),
    )!,
  }
}

export function drawnEdges({ edges }: Canvas): DrawnEdge[] {
  return edges.map((edge) => ({ ...edge, ...edgePath(edge) }))
}
