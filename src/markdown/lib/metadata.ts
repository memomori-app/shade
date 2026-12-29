import { isAlias, isMap, isSeq, parseDocument, type YAMLMap } from 'yaml'
import {
  classifyProperty,
  isEmptyNode,
  scalarOf,
} from '@memomori-app/shade/markdown/lib/properties'

export type MetadataValue =
  | { kind: 'text'; text: string }
  | { kind: 'link'; href: string; label: string }
  | { kind: 'date'; text: string; source: string }
  | { kind: 'number'; text: string }
  | { kind: 'flag'; value: boolean }
  | { kind: 'tags'; tags: string[] }
  | { kind: 'items'; items: MetadataValue[] }
  | { kind: 'fields'; fields: MetadataField[] }
  | { kind: 'raw'; text: string }

export type MetadataField = { key: string; value: MetadataValue }

export const MAX_DEPTH = 3

const MAX_TAG_LENGTH = 32

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/

function formatDate(source: string): string {
  const match = DATE_PATTERN.exec(source)
  if (!match) return source
  const [, year, month, day, hour, minute] = match
  const date = `${MONTHS[Number(month) - 1]} ${Number(day)}, ${year}`
  return hour ? `${date} · ${hour}:${minute}` : date
}

function formatUrl(href: string): string | null {
  let url
  try {
    url = new URL(href)
  } catch {
    return null
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
  const path = url.pathname === '/' ? '' : url.pathname.replace(/\/$/, '')
  return `${url.host.replace(/^www\./, '')}${path}${url.search}`
}

export function classifyScalar(
  written: string,
  quoted: boolean,
): MetadataValue {
  const row = classifyProperty(written, quoted)
  switch (row.kind) {
    case 'bool':
      return { kind: 'flag', value: row.text === 'true' }
    case 'number':
      return { kind: 'number', text: row.display }
    case 'date':
    case 'datetime':
      return { kind: 'date', text: formatDate(row.display), source: written }
    default: {
      const label = formatUrl(written)
      return label
        ? { kind: 'link', href: written, label }
        : { kind: 'text', text: written }
    }
  }
}

function classify(node: unknown, depth: number): MetadataValue {
  const scalar = scalarOf(node)
  if (scalar) return classifyScalar(scalar.written, scalar.quoted)
  if (isAlias(node)) return { kind: 'raw', text: node.toString() }

  if (depth >= MAX_DEPTH) {
    return {
      kind: 'raw',
      text: JSON.stringify((node as { toJSON(): unknown }).toJSON()),
    }
  }

  if (isSeq(node)) {
    const items = node.items
      .filter((item) => !isEmptyNode(item))
      .map((item) => classify(item, depth + 1))
    const tags = items.every(
      (item) => item.kind === 'text' && item.text.length <= MAX_TAG_LENGTH,
    )
    if (tags) {
      return {
        kind: 'tags',
        tags: items.map((item) => (item as { text: string }).text),
      }
    }
    return { kind: 'items', items }
  }

  if (isMap(node))
    return { kind: 'fields', fields: toFields(node.items, depth + 1) }

  return { kind: 'raw', text: String(node) }
}

function toFields(
  pairs: { key: unknown; value: unknown }[],
  depth: number,
): MetadataField[] {
  const fields: MetadataField[] = []
  for (const pair of pairs) {
    if (isEmptyNode(pair.value)) continue
    const key = scalarOf(pair.key)
    if (!key) continue
    fields.push({ key: key.written, value: classify(pair.value, depth) })
  }
  return fields
}

export function readMapping(raw: string): {
  mapping: YAMLMap | null
  broken: boolean
} {
  const { contents, errors } = parseDocument(raw)
  return {
    mapping: isMap(contents) ? contents : null,
    broken: errors.length > 0,
  }
}

export function parseMapping(raw: string): YAMLMap | null {
  const { mapping, broken } = readMapping(raw)
  return broken ? null : mapping
}

export function parseMetadata(raw: string): MetadataField[] | null {
  const mapping = parseMapping(raw)
  return mapping && toFields(mapping.items, 0)
}
