import {
  around,
  type Box,
  type Canvas,
} from '@memomori-app/shade/file/lib/canvas/canvas'
import { edgePath } from '@memomori-app/shade/file/lib/canvas/edge-path'

type Shape = Box & { color?: string }

export type CanvasOutline = {
  viewBox: string
  groups: Shape[]
  cards: Shape[]
  lines: { line: string; color?: string }[]
}

const MAX_SHAPES = 400

const shape = ({ x, y, width, height, color }: Shape): Shape => ({
  x,
  y,
  width,
  height,
  color,
})

export function outlineOf(canvas: Canvas): CanvasOutline | null {
  const groups = canvas.groups.slice(0, MAX_SHAPES).map(shape)
  const cards = canvas.cards.slice(0, MAX_SHAPES).map(shape)
  const bounds = around([...groups, ...cards])
  if (!bounds) return null
  const { x, y, width, height } = bounds
  const margin = Math.max(width, height) / 50
  return {
    viewBox: `${x - margin} ${y - margin} ${width + margin * 2} ${height + margin * 2}`,
    groups,
    cards,
    lines: canvas.edges.slice(0, MAX_SHAPES).map((edge) => ({
      line: edgePath(edge).line,
      color: edge.color,
    })),
  }
}
