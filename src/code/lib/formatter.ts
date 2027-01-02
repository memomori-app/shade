import type { Plugin } from 'prettier'
import { extensionOf } from '@memomori-app/shade/core/utils/path'

type Prettier = typeof import('prettier/standalone')

type Options = { parser: string; plugins: Plugin[]; proseWrap: 'preserve' }

type Span = { start: number; end: number }

type MarkdownNode = {
  type: string
  position: { start: { offset: number }; end: { offset: number } }
  children?: MarkdownNode[]
}

export type FormatKind = 'markdown' | 'text' | 'drawing'

export type TidyLine = (line: string) => string

export type FormatTarget = { kind: FormatKind; fileName: string }

export type Formatter = {
  parser: string
  plugins: () => Promise<Plugin[]>
}

const estree = () => import('prettier/plugins/estree') as Promise<Plugin>
const babel = () => import('prettier/plugins/babel')
const postcss = () => import('prettier/plugins/postcss')

const markdown: Formatter = {
  parser: 'markdown',
  plugins: async () => [await import('prettier/plugins/markdown')],
}
const javascript: Formatter = {
  parser: 'babel',
  plugins: () => Promise.all([babel(), estree()]),
}
const typescript: Formatter = {
  parser: 'typescript',
  plugins: () => Promise.all([import('prettier/plugins/typescript'), estree()]),
}
const json: Formatter = {
  parser: 'json',
  plugins: () => Promise.all([babel(), estree()]),
}
const css: Formatter = {
  parser: 'css',
  plugins: async () => [await postcss()],
}
const html: Formatter = {
  parser: 'html',
  plugins: async () => [await import('prettier/plugins/html')],
}
const yaml: Formatter = {
  parser: 'yaml',
  plugins: async () => [await import('prettier/plugins/yaml')],
}
const graphql: Formatter = {
  parser: 'graphql',
  plugins: async () => [await import('prettier/plugins/graphql')],
}

const FORMATTERS: Record<string, Formatter | undefined> = {
  md: markdown,
  markdown: markdown,
  js: javascript,
  mjs: javascript,
  cjs: javascript,
  jsx: javascript,
  ts: typescript,
  mts: typescript,
  cts: typescript,
  tsx: typescript,
  json: json,
  json5: { ...json, parser: 'json5' },
  css: css,
  scss: { ...css, parser: 'scss' },
  less: { ...css, parser: 'less' },
  html: html,
  htm: html,
  vue: { ...html, parser: 'vue' },
  yaml: yaml,
  yml: yaml,
  graphql: graphql,
  gql: graphql,
}

export function formatterFor({
  kind,
  fileName,
}: FormatTarget): Formatter | null {
  switch (kind) {
    case 'markdown':
      return markdown
    case 'text': {
      const byExtension = FORMATTERS[extensionOf(fileName)] ?? null
      return byExtension === markdown ? null : byExtension
    }
    default:
      return null
  }
}

export async function formatWith(
  source: string,
  formatter: Formatter,
  tidyLayoutLine: TidyLine = (line) => line,
): Promise<string> {
  const [standalone, plugins] = await Promise.all([
    import('prettier/standalone'),
    formatter.plugins(),
  ])
  const options: Options = {
    parser: formatter.parser,
    plugins,
    proseWrap: 'preserve',
  }
  if (formatter.parser !== 'markdown') return standalone.format(source, options)
  return shieldLayouts(source, tidyLayoutLine, (text) =>
    formatShieldingSubscripts(standalone, text, options),
  )
}

const LAYOUT_LINE =
  /^([ \t>]*(?:(?:[-*+]|\d+[.)])[ \t]+)*)(:{3,}(?:[ \t]*[a-z][\w-]*(?:[ \t].*)?)?)[ \t]*$/i
const FENCE_LINE = /^[ \t>]*(?:(?:[-*+]|\d+[.)])[ \t]+)*(`{3,}|~{3,})(.*)$/

async function shieldLayouts(
  source: string,
  tidy: TidyLine,
  format: (text: string) => Promise<string>,
) {
  let nonce = 0
  while (source.includes(`<!--layout${nonce}n`)) nonce++
  const kept: string[] = []
  let fence = ''
  let isCode = false
  const shielded = source.split('\n').map((line) => {
    const [, marks = '', after = ''] = FENCE_LINE.exec(line) ?? []
    if (fence) {
      if (marks.startsWith(fence) && !after.trim()) fence = ''
      if (!fence || isCode) return line
    } else if (marks && !(marks[0] === '`' && after.includes('`'))) {
      fence = marks
      isCode = !/^(?:md|markdown)$/i.test(after.trim())
      return line
    }
    const [, before = '', text] = LAYOUT_LINE.exec(line) ?? []
    if (text === undefined) return line
    kept.push(tidy(text))
    return `${before}<!--layout${nonce}n${kept.length - 1}-->`
  })
  if (kept.length === 0) return format(source)
  const formatted = await format(shielded.join('\n'))
  return formatted.replace(
    new RegExp(`<!--layout${nonce}n(\\d+)-->`, 'g'),
    (_, index) => kept[Number(index)]!,
  )
}

async function formatShieldingSubscripts(
  standalone: Prettier,
  source: string,
  options: Options,
) {
  const spans = subscriptSpans(await parse(standalone, source, options), source)
  if (spans.length === 0) return standalone.format(source, options)

  let nonce = 0
  while (source.includes(`msub${nonce}n`)) nonce++
  let shielded = ''
  let last = 0
  spans.forEach((span, index) => {
    shielded += source.slice(last, span.start) + `msub${nonce}n${index}e`
    last = span.end
  })
  shielded += source.slice(last)

  const formatted = await standalone.format(shielded, options)
  return formatted.replace(
    new RegExp(`msub${nonce}n(\\d+)e`, 'g'),
    (_, index) => {
      const span = spans[Number(index)]
      return source.slice(span.start, span.end)
    },
  )
}

// Prettier's types leave out its parser.
async function parse(
  standalone: Prettier,
  source: string,
  options: Options,
): Promise<MarkdownNode> {
  const { __debug } = standalone as unknown as {
    __debug: {
      parse: (
        source: string,
        options: Options,
      ) => Promise<{ ast: MarkdownNode }>
    }
  }
  return (await __debug.parse(source, options)).ast
}

function subscriptSpans(
  node: MarkdownNode,
  source: string,
  spans: Span[] = [],
): Span[] {
  if (node.type === 'delete') {
    const start = node.position.start.offset
    const end = node.position.end.offset
    if (!source.startsWith('~~', start)) {
      spans.push({ start, end })
      return spans
    }
  }
  for (const child of node.children ?? []) subscriptSpans(child, source, spans)
  return spans
}
