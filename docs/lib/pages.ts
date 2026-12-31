import type { ComponentType } from 'react'
import type { MDXComponents } from 'mdx/types'
import type { Heading, Uses } from '../headings.ts'
import { findPage, markdownPath, type Page } from './site-map.ts'
import { loadCode, loadExample, loadProps, once } from './load.ts'

type Body = ComponentType<{ components: MDXComponents }>

export function headOf(path: string) {
  const page = findPage(path)
  const name = page?.title ?? 'Page not found'
  const title =
    name === 'Shade'
      ? 'Shade, the design system of MemoMori'
      : `${name} · Shade`
  return {
    meta: [
      { title },
      { name: 'description', content: page?.description },
      { property: 'og:title', content: title },
    ],
    links: page && [
      { rel: 'alternate', type: 'text/markdown', href: markdownPath(page) },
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

const loadUses = once(
  import.meta.glob<Uses>('../pages/**/*.mdx', {
    query: '?uses',
    import: 'default',
  }),
  (file) => `../pages/${file}.mdx`,
)

export const pageBody = (path: string) => loadBody(findPage(path)!.file)

export async function loadPage(path: string) {
  const { file } = findPage(path)!
  const [uses] = await Promise.all([loadUses(file), loadBody(file)])
  await Promise.all([
    ...uses.examples.map(loadCode),
    ...(import.meta.env.SSR ? [] : uses.examples.map(loadExample)),
    ...uses.props.map(loadProps),
  ])
}
