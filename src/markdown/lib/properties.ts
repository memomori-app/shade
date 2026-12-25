import { isAlias, isMap, isScalar, isSeq, parseDocument } from 'yaml'
import type { Scalar } from 'yaml'
import { findFrontmatter } from '@memomori-app/charon/frontmatter'
import { parseDate, parseNumber } from './scalars'

export type PropertyKind =
  | 'text'
  | 'number'
  | 'date'
  | 'datetime'
  | 'bool'
  | 'empty'

export type PropertyRow = {
  key: string
  kind: PropertyKind
  text: string
  display: string
  number?: string
  date?: string
  at?: string
}

const MAX_PROPERTY_KEY_BYTES = 128
const MAX_PROPERTY_VALUE_BYTES = 512
const MAX_NOTE_PROPERTIES = 1000
const MAX_FRONTMATTER_BYTES = 64 << 10
const MAX_DEPTH = 3

const encoder = new TextEncoder()
const decoder = new TextDecoder()

function capBytes(value: string, limit: number): string {
  const bytes = encoder.encode(value)
  if (bytes.length <= limit) return value
  let cut = limit
  while (cut > 0 && (bytes[cut]! & 0xc0) === 0x80) cut--
  return decoder.decode(bytes.slice(0, cut))
}

type Classified = Omit<PropertyRow, 'key'>

const EMPTY: Classified = { kind: 'empty', text: '', display: '' }

export function classifyProperty(written: string, quoted: boolean): Classified {
  if (written.trim() === '') return EMPTY
  if (!quoted) {
    if (['null', 'Null', 'NULL', '~'].includes(written)) return EMPTY
    if (['true', 'True', 'TRUE'].includes(written))
      return { kind: 'bool', text: 'true', display: written }
    if (['false', 'False', 'FALSE'].includes(written))
      return { kind: 'bool', text: 'false', display: written }
    const number = parseNumber(written)
    if (number !== null)
      return { kind: 'number', text: written, display: written, number }
  }
  const date = parseDate(written)
  if (date) {
    return date.at
      ? {
          kind: 'datetime',
          text: written,
          display: written,
          date: date.date,
          at: date.at,
        }
      : { kind: 'date', text: written, display: written, date: date.date }
  }
  const capped = capBytes(written, MAX_PROPERTY_VALUE_BYTES)
  return { kind: 'text', text: capped, display: capped }
}

export function scalarOf(
  node: unknown,
): { written: string; quoted: boolean } | null {
  if (node === null || node === undefined) return { written: '', quoted: false }
  if (!isScalar(node)) return null
  const scalar = node as Scalar
  if (scalar.type === 'QUOTE_DOUBLE' || scalar.type === 'QUOTE_SINGLE')
    return { written: String(scalar.value ?? ''), quoted: true }
  if (scalar.type === 'BLOCK_LITERAL' || scalar.type === 'BLOCK_FOLDED')
    return {
      written: String(scalar.value ?? '').replace(/\n+$/, ''),
      quoted: true,
    }
  if (scalar.source !== undefined)
    return { written: scalar.source, quoted: false }
  return {
    written: scalar.value === null ? '' : String(scalar.value),
    quoted: false,
  }
}

function keyOf(node: unknown): string | null {
  if (!isScalar(node)) return null
  const scalar = scalarOf(node)
  if (!scalar) return null
  if (!scalar.quoted && scalar.written === '<<') return null
  return scalar.written
}

export function isEmptyNode(node: unknown): boolean {
  const scalar = scalarOf(node)
  if (scalar)
    return classifyProperty(scalar.written, scalar.quoted).kind === 'empty'
  if (isSeq(node)) return node.items.every(isEmptyNode)
  if (isMap(node)) return node.items.every((pair) => isEmptyNode(pair.value))
  return false
}

export function extractProperties(content: string): PropertyRow[] {
  const raw = findFrontmatter(content)?.raw
  if (raw === undefined || encoder.encode(raw).length > MAX_FRONTMATTER_BYTES)
    return []
  const doc = parseDocument(raw)
  if (doc.errors.length > 0 || !isMap(doc.contents)) return []

  const out: PropertyRow[] = []
  const add = (key: string, row: Classified) => {
    if (
      out.length >= MAX_NOTE_PROPERTIES ||
      key === '' ||
      encoder.encode(key).length > MAX_PROPERTY_KEY_BYTES
    )
      return
    out.push({ key, ...row })
  }

  const value = (key: string, node: unknown, depth: number) => {
    const scalar = scalarOf(node)
    if (scalar) return add(key, classifyProperty(scalar.written, scalar.quoted))
    if (isAlias(node)) return
    if (depth >= MAX_DEPTH) {
      const json = JSON.stringify((node as { toJSON(): unknown }).toJSON())
      const capped = capBytes(json, MAX_PROPERTY_VALUE_BYTES)
      return add(key, { kind: 'text', text: capped, display: capped })
    }
    if (isSeq(node)) {
      for (const item of node.items)
        if (!isEmptyNode(item)) value(key, item, depth + 1)
    } else if (isMap(node)) {
      fields(key, node.items, depth + 1)
    }
  }

  const fields = (
    prefix: string,
    pairs: { key: unknown; value: unknown }[],
    depth: number,
  ) => {
    for (const pair of pairs) {
      const name = keyOf(pair.key)
      if (name === null) continue
      const key = prefix ? `${prefix}.${name}` : name
      if (isEmptyNode(pair.value)) add(key, EMPTY)
      else value(key, pair.value, depth)
    }
  }

  fields('', doc.contents.items, 0)
  return out
}
