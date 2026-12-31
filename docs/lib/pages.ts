import type { ComponentType } from 'react'
import type { MDXComponents } from 'mdx/types'
import type { Heading } from '../headings.ts'
import { once } from './load.ts'

type Body = ComponentType<{ components: MDXComponents }>

export type Page = {
  path: string
  file: string
  title: string
  description: string
}

const page = (file: string, title: string, description: string): Page => ({
  path: file === 'introduction' ? '/' : `/${file}`,
  file,
  title,
  description,
})

export const sections: { title: string; pages: Page[] }[] = [
  {
    title: 'Start',
    pages: [
      page(
        'introduction',
        'Shade',
        'React components for notes, files and editors. Try them here, change the code, and copy what you need.',
      ),
      page('installation', 'Installation', 'Add Shade to a React app.'),
    ],
  },
  {
    title: 'Core',
    pages: [
      page('core/button', 'Button', 'Runs an action, or opens a link.'),
      page(
        'core/dialog',
        'Dialog',
        'Asks for something over the page. On a phone it rises from the bottom.',
      ),
    ],
  },
  {
    title: 'Markdown',
    pages: [
      page(
        'markdown/code-editor',
        'Code editor',
        'Edits Markdown and code, as plain text or as a live preview.',
      ),
    ],
  },
]

export const pages = sections.flatMap((section) => section.pages)

export function findPage(path: string) {
  return pages.find((candidate) => candidate.path === path)
}

export function headOf(path: string) {
  const page = findPage(path)
  const name = page?.title ?? 'Page not found'
  const title = name === 'Shade' ? 'Shade, React components' : `${name} · Shade`
  return {
    meta: [
      { title },
      { name: 'description', content: page?.description },
      { property: 'og:title', content: title },
    ],
  }
}

const headings = import.meta.glob<Heading[]>('../pages/**/*.mdx', {
  query: '?headings',
  import: 'default',
  eager: true,
})

export const headingsOf = (page: Page) => headings[`../pages/${page.file}.mdx`]!

const loadBody = once(
  import.meta.glob<Body>('../pages/**/*.mdx', { import: 'default' }),
  (file) => `../pages/${file}.mdx`,
)

export const loadPage = (path: string) => loadBody(findPage(path)!.file)
