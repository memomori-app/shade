import { isRecord } from '@memomori-app/shade/core/utils/is-record'

export type Side = 'top' | 'right' | 'bottom' | 'left'

export type Box = { x: number; y: number; width: number; height: number }

type NodeBase = Box & { id: string; color?: string }

export type CanvasText = NodeBase & { type: 'text'; text: string }
export type CanvasFile = NodeBase & {
  type: 'file'
  file: string
  subpath: string
}
export type CanvasLink = NodeBase & { type: 'link'; url: string }
export type CanvasGroup = NodeBase & {
  type: 'group'
  label: string
  background?: string
  contained: boolean
}

export type CanvasCard = CanvasText | CanvasFile | CanvasLink
export type CanvasNode = CanvasCard | CanvasGroup

export type CanvasEdge = {
  id: string
  from: CanvasNode
  to: CanvasNode
  fromSide?: Side
  toSide?: Side
  fromArrow: boolean
  toArrow: boolean
  color?: string
  label: string
}

export type Canvas = {
  ok: true
  groups: CanvasGroup[]
  cards: CanvasCard[]
  edges: CanvasEdge[]
  bounds: Box | null
  unreadable: number
}

export type CanvasProblem = { ok: false; error: string }

const FARTHEST = 10_000_000
const SIDES: ReadonlySet<unknown> = new Set(['top', 'right', 'bottom', 'left'])

const PRESETS: Record<string, string> = {
  '1': 'light-dark(#d23f3a, #f7857f)',
  '2': 'light-dark(#cf6f16, #eda266)',
  '3': 'light-dark(#b98a00, #e5c562)',
  '4': 'light-dark(#1f8f56, #7ac897)',
  '5': 'light-dark(#11889c, #6cc7d6)',
  '6': 'light-dark(#7d52c7, #b698ee)',
}

const text = (value: unknown) => (typeof value === 'string' ? value : '')

const side = (value: unknown) =>
  SIDES.has(value) ? (value as Side) : undefined

function color(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  if (Object.hasOwn(PRESETS, value)) return PRESETS[value]
  return /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(value)
    ? value
    : undefined
}

function readBox({ x, y, width, height }: Record<string, unknown>): Box | null {
  const numbers = [x, y, width, height]
  if (
    !numbers.every((n) => Number.isFinite(n) && Math.abs(Number(n)) < FARTHEST)
  )
    return null
  if (Number(width) <= 0 || Number(height) <= 0) return null
  return { x, y, width, height } as Box
}

function readNode(value: unknown): CanvasNode | null {
  if (!isRecord(value)) return null
  const box = readBox(value)
  if (!box || typeof value.id !== 'string') return null
  const base = { ...box, id: value.id, color: color(value.color) }
  switch (value.type) {
    case 'text':
      return { ...base, type: 'text', text: text(value.text) }
    case 'file':
      return value.file && typeof value.file === 'string'
        ? {
            ...base,
            type: 'file',
            file: value.file,
            subpath: text(value.subpath),
          }
        : null
    case 'link':
      return { ...base, type: 'link', url: text(value.url) }
    case 'group':
      return {
        ...base,
        type: 'group',
        label: text(value.label),
        background: text(value.background) || undefined,
        contained: value.backgroundStyle === 'ratio',
      }
    default:
      return null
  }
}

function readEdge(
  value: unknown,
  index: number,
  nodes: ReadonlyMap<string, CanvasNode>,
): CanvasEdge | null {
  if (!isRecord(value)) return null
  const from = nodes.get(text(value.fromNode))
  const to = nodes.get(text(value.toNode))
  if (!from || !to) return null
  return {
    id: String(index),
    from,
    to,
    fromSide: side(value.fromSide),
    toSide: side(value.toSide),
    fromArrow: value.fromEnd === 'arrow',
    toArrow: value.toEnd !== 'none',
    color: color(value.color),
    label: text(value.label),
  }
}

export function around(boxes: readonly Box[]): Box | null {
  if (boxes.length === 0) return null
  let left = Infinity
  let top = Infinity
  let right = -Infinity
  let bottom = -Infinity
  for (const { x, y, width, height } of boxes) {
    left = Math.min(left, x)
    top = Math.min(top, y)
    right = Math.max(right, x + width)
    bottom = Math.max(bottom, y + height)
  }
  return { x: left, y: top, width: right - left, height: bottom - top }
}

export function parseCanvas(content: string): Canvas | CanvasProblem {
  let data: unknown
  try {
    data = content.trim() ? JSON.parse(content) : {}
  } catch {
    return { ok: false, error: 'This file is not valid JSON.' }
  }
  if (!isRecord(data)) return { ok: false, error: 'This file is not a canvas.' }
  const { nodes: rawNodes = [], edges: rawEdges = [] } = data
  if (!Array.isArray(rawNodes) || !Array.isArray(rawEdges))
    return { ok: false, error: 'This file is not a canvas.' }

  const nodes = new Map<string, CanvasNode>()
  for (const raw of rawNodes) {
    const node = readNode(raw)
    if (node && !nodes.has(node.id)) nodes.set(node.id, node)
  }
  const shown = [...nodes.values()]
  return {
    ok: true,
    groups: shown.filter((node) => node.type === 'group'),
    cards: shown.filter((node) => node.type !== 'group'),
    edges: rawEdges
      .map((edge, index) => readEdge(edge, index, nodes))
      .filter((edge) => edge !== null),
    bounds: around(shown),
    unreadable: rawNodes.length - shown.length,
  }
}
