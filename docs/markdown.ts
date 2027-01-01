import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'
import { describeProps } from './describe-props.ts'
import { readSections } from './headings.ts'
import { markdownPath, pages, type Page } from './lib/site-map.ts'
import { createPropsReader } from './props.ts'

type ReadProps = ReturnType<typeof createPropsReader>

const root = import.meta.dirname
const FENCE = /(^```[\s\S]*?^```$)/m

function aboutOf(attributes: string): Record<string, string> {
  const about = /about=\{(\{[\s\S]*\})\}/.exec(attributes)?.[1]
  return about ? new Function(`return (${about})`)() : {}
}

function attribute(attributes: string, name: string) {
  return new RegExp(`\\b${name}="([^"]+)"`).exec(attributes)?.[1] ?? ''
}

const listOf = (about: Record<string, string>) =>
  Object.entries(about)
    .map(([name, text]) => `- \`${name}\`: ${text}`)
    .join('\n')

function propsOf(attributes: string, readProps: ReadProps) {
  const name = attribute(attributes, 'of')
  const file = resolve(root, `../src/${attribute(attributes, 'from')}.tsx`)
  const about = aboutOf(attributes)
  const component = readProps(file)[name]!
  const props = describeProps(component, Object.keys(about)).map((prop) =>
    [
      `- \`${prop.name}\`${prop.required ? ' (required)' : ''}:`,
      about[prop.name],
      `Type: \`${prop.type}\`.`,
      prop.initial && `Starts as \`${prop.initial}\`.`,
    ]
      .filter(Boolean)
      .join(' '),
  )
  const rest =
    component.element &&
    `It also takes the props of a \`<${component.element}>\`.`
  return [props.join('\n'), rest].filter(Boolean).join('\n\n')
}

function exampleOf(attributes: string) {
  const file = resolve(root, `examples/${attribute(attributes, 'name')}.tsx`)
  return `\`\`\`tsx\n${readFileSync(file, 'utf8').trimEnd()}\n\`\`\``
}

export function toMarkdown(
  page: Page,
  readProps: ReadProps,
  toExample = exampleOf,
) {
  const source = readFileSync(resolve(root, `pages/${page.file}.mdx`), 'utf8')
  const body = source
    .split(FENCE)
    .map((part) =>
      part.startsWith('```')
        ? part
        : part
            .replaceAll(/^import .*$/gm, '')
            .replaceAll(
              /^<([A-Z]\w*)\b([\s\S]*?)\/>$/gm,
              (_, component: string, attributes: string) => {
                if (component === 'Example') return toExample(attributes)
                if (component === 'Props') return propsOf(attributes, readProps)
                if (component === 'Tokens') return listOf(aboutOf(attributes))
                if (component === 'Playground') return ''
                throw new Error(`${page.file} has no Markdown for ${component}`)
              },
            )
            .replaceAll(/\]\((\/[^)#]+)(#[^)]*)?\)/g, ']($1.md$2)'),
    )
    .join('')
  return `# ${page.title}\n\n${page.description}\n\n${body}`
    .replaceAll(/\n{3,}/g, '\n\n')
    .trimEnd()
    .concat('\n')
}

export function toSections(file: string, readProps: ReadProps) {
  const page = pages.find(
    (page) => resolve(root, `pages/${page.file}.mdx`) === file,
  )
  return page ? readSections(toMarkdown(page, readProps, () => '')) : []
}

export function markdownPages(): Plugin {
  return {
    name: 'shade-docs-markdown',
    applyToEnvironment: (environment) => environment.name === 'client',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const page = pages.find((page) => markdownPath(page) === request.url)
        if (!page) return next()
        response.setHeader('content-type', 'text/markdown; charset=utf-8')
        response.end(toMarkdown(page, createPropsReader()))
      })
    },
    generateBundle() {
      const readProps = createPropsReader()
      for (const page of pages)
        this.emitFile({
          type: 'asset',
          fileName: markdownPath(page).slice(1),
          source: toMarkdown(page, readProps),
        })
    },
  }
}
