import { isMap, isScalar, isSeq } from 'yaml'
import type { Scalar } from 'yaml'
import { parseDate, parseNumber } from './scalars'

export type PropertyKind =
  | 'text'
  | 'number'
  | 'date'
  | 'datetime'
  | 'bool'
  | 'empty'

export type PropertyValue = {
  kind: PropertyKind
  text: string
  display: string
  number?: string
  date?: string
  at?: string
}

const EMPTY: PropertyValue = { kind: 'empty', text: '', display: '' }

export function classifyProperty(
  written: string,
  quoted: boolean,
): PropertyValue {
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
  return { kind: 'text', text: written, display: written }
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

export function isEmptyNode(node: unknown): boolean {
  const scalar = scalarOf(node)
  if (scalar)
    return classifyProperty(scalar.written, scalar.quoted).kind === 'empty'
  if (isSeq(node)) return node.items.every(isEmptyNode)
  if (isMap(node)) return node.items.every((pair) => isEmptyNode(pair.value))
  return false
}
