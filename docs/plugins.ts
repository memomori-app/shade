import { readFileSync } from 'node:fs'
import mdx from '@mdx-js/rollup'
import type { Plugin } from 'vite'
import { readHeadings, readUses } from './headings.ts'
import { highlight } from './highlight.ts'
import { createPropsReader } from './props.ts'

type Node = {
  type: string
  lang?: string
  value?: string
  children?: Node[]
  data?: object
}

function highlightFences() {
  return async (tree: Node) => {
    const fences: Node[] = []
    const visit = (node: Node) => {
      if (node.type === 'code') fences.push(node)
      node.children?.forEach(visit)
    }
    visit(tree)
    for (const fence of fences) {
      const source = fence.value ?? ''
      fence.data = {
        hProperties: {
          source,
          html: await highlight(source, fence.lang ?? 'plaintext'),
        },
      }
    }
  }
}

const QUERY = /\?(code|props|headings|uses)$/
const ID = /^\0docs-(code|props|headings|uses):(.+)\.js$/

function readSources(): Plugin {
  let readProps = createPropsReader()

  const load = {
    code: async (file: string) => {
      const source = readFileSync(file, 'utf8').trimEnd()
      return { source, html: await highlight(source, 'tsx') }
    },
    props: (file: string) => readProps(file),
    headings: (file: string) => readHeadings(readFileSync(file, 'utf8')),
    uses: (file: string) => readUses(readFileSync(file, 'utf8')),
  }

  return {
    name: 'shade-docs',
    enforce: 'pre',
    async resolveId(source, importer) {
      const kind = QUERY.exec(source)?.[1]
      if (!kind) return
      const file = await this.resolve(source.replace(QUERY, ''), importer)
      return file && `\0docs-${kind}:${file.id}.js`
    },
    async load(id) {
      const [, kind, file] = ID.exec(id) ?? []
      if (!kind || !file) return
      this.addWatchFile(file)
      const value = await load[kind as keyof typeof load](file)
      return `export default ${JSON.stringify(value)}`
    },
    watchChange() {
      readProps = createPropsReader()
    },
  }
}

export const docsPlugins = [
  readSources(),
  mdx({ remarkPlugins: [highlightFences] }),
]
