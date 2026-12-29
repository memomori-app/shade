import { isMap, isScalar, isSeq, type YAMLMap } from 'yaml'
import { findFrontmatter } from '@memomori-app/charon/frontmatter'
import { boundedCache } from '@memomori-app/shade/core/utils/bounded-cache'
import type { Span } from '@memomori-app/shade/markdown/lib/codemirror/live-view/reveal'
import {
  classifyScalar,
  MAX_DEPTH,
  readMapping,
  type MetadataValue,
} from '@memomori-app/shade/markdown/lib/metadata'
import { scalarOf } from '@memomori-app/shade/markdown/lib/properties'

export type PropertyPart = Span &
  (
    | { kind: 'fence' }
    | { kind: 'key'; end: number }
    | { kind: 'dash' }
    | { kind: 'mark' }
    | { kind: 'item'; path: string; text: string }
    | { kind: 'value'; path: string; value: MetadataValue }
  )

const FENCE_LENGTH = 3
const MAX_LENGTH = 8_000
const MAX_CACHED = 8

export type FrontmatterReading = {
  parts: readonly PropertyPart[]
  brokenTo: number | null
}

const UNREAD: FrontmatterReading = { parts: [], brokenTo: null }

const cache = boundedCache<FrontmatterReading>(MAX_CACHED)

function readParts(text: string, mapping: YAMLMap): readonly PropertyPart[] {
  const parts: PropertyPart[] = [{ kind: 'fence', from: 0, to: FENCE_LENGTH }]
  const add = (part: PropertyPart) => {
    if (part.from < part.to && !text.slice(part.from, part.to).includes('\n'))
      parts.push(part)
  }

  function scalar(node: unknown, path: string, listed: boolean) {
    const read = scalarOf(node)
    if (!read || !isScalar(node) || !node.range) return
    const [from, to] = node.range
    if (from === to || node.type?.startsWith('BLOCK_')) return
    const value = classifyScalar(read.written, read.quoted)
    if (value.kind !== 'text') {
      add({ kind: 'value', from, to, path, value })
      return
    }
    const inset = node.type?.startsWith('QUOTE_') ? 1 : 0
    const inner = { from: from + inset, to: to - inset }
    if (text.slice(inner.from, inner.to) !== read.written) return
    add({ kind: 'mark', from, to: inner.from })
    add(
      listed
        ? { kind: 'item', ...inner, path, text: read.written }
        : { kind: 'value', ...inner, path, value },
    )
    add({ kind: 'mark', from: inner.to, to })
  }

  function walk(node: unknown, path: string, depth: number) {
    if (isMap(node)) {
      if (node.flow || depth >= MAX_DEPTH) return
      for (const { key, value } of node.items) {
        const name = scalarOf(key)?.written
        if (!name || !isScalar(key) || !key.range) continue
        const [from, to] = key.range
        const colon = /^ *: */.exec(text.slice(to))
        if (!colon) continue
        const inner = path ? `${path}.${name}` : name
        add({ kind: 'key', from, to, end: to + colon[0].length })
        walk(value, inner, depth + 1)
      }
      return
    }
    if (!isSeq(node) || !node.range) {
      scalar(node, path, false)
      return
    }
    if (!node.items.every(isScalar)) {
      if (!node.flow) for (const item of node.items) walk(item, path, depth)
      return
    }
    let [at] = node.range
    const markUpTo = (to: number) => {
      if (/^[\s[\],]*$/.test(text.slice(at, to)))
        add({ kind: 'mark', from: at, to })
    }
    for (const item of node.items) {
      if (!item.range) continue
      const [from, to] = item.range
      const line = text.lastIndexOf('\n', from - 1) + 1
      if (node.flow) markUpTo(from)
      else if (/^ *- *$/.test(text.slice(line, from)))
        add({ kind: 'dash', from: line, to: from })
      scalar(item, path, true)
      at = to
    }
    if (node.flow) markUpTo(node.range[1])
  }

  walk(mapping, '', 0)
  const close = text.length + 1
  parts.push({ kind: 'fence', from: close, to: close + FENCE_LENGTH })
  return parts
}

function read(text: string, closed: boolean): FrontmatterReading {
  const { mapping, broken } = readMapping(text)
  if (!closed) return { parts: [], brokenTo: mapping ? text.length : null }
  if (broken) return { parts: [], brokenTo: text.length + 1 + FENCE_LENGTH }
  return { parts: mapping ? readParts(text, mapping) : [], brokenTo: null }
}

function firstParagraph(source: string): string {
  const blank = source.search(/\n[ \t]*(?:\n|$)/)
  return blank === -1 ? source : source.slice(0, blank)
}

export function readFrontmatter(source: string): FrontmatterReading {
  const found = findFrontmatter(source)
  const text = found
    ? source.slice(0, FENCE_LENGTH + 1 + found.raw.length)
    : firstParagraph(source)
  if (text.length > MAX_LENGTH) return UNREAD
  const key = `${found ? 'closed' : 'open'}\n${text}`
  const cached = cache.get(key)
  if (cached) return cached
  const reading = read(text, found !== null)
  cache.set(key, reading)
  return reading
}
