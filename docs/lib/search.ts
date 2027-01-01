import MiniSearch from 'minisearch'
import type { Section } from '../headings.ts'
import { pages } from './site-map.ts'

export type Result = {
  href: string
  title: string
  heading: string
  text: string
  words: string[]
}

const BETWEEN = /[\p{Z}\p{C}\p{P}=<>|`]+/u
const HUMP = /(?<=[\p{Ll}\p{N}])(?=\p{Lu})|(?<=\p{Lu})(?=\p{Lu}\p{Ll})/u
const FILLER = new Set(
  'a an and are as at be by can do does for from how i in is it my of on or should that the this to what when where which who why will with you your'.split(
    ' ',
  ),
)

const sections = import.meta.glob<Section[]>('../pages/**/*.mdx', {
  query: '?sections',
  import: 'default',
  eager: true,
})

const wordsOf = (text: string) => text.split(BETWEEN).filter(Boolean)

const withParts = (word: string) => {
  const parts = word.split(HUMP)
  return parts.length > 1 ? [word, ...parts] : parts
}

const stemOf = (term: string) =>
  term.replace(/(?<=[a-z]{4})(ing|ed)s?$|(?<=[a-z]{2}[^s\W])s$/, '')

const engine = new MiniSearch<Omit<Result, 'words'>>({
  idField: 'href',
  fields: ['name', 'title', 'text'],
  storeFields: ['title', 'heading', 'text'],
  extractField: (entry, field) =>
    field === 'name'
      ? entry.heading || entry.title
      : entry[field as keyof typeof entry],
  tokenize: (text) => wordsOf(text).flatMap(withParts),
  searchOptions: {
    tokenize: (term) => [term],
    prefix: true,
    boost: { name: 3, title: 2 },
  },
})

engine.addAll(
  pages.flatMap((page) =>
    sections[`../pages/${page.file}.mdx`]!.map(({ id, heading, text }) => ({
      href: id ? `${page.path}#${id}` : page.path,
      title: page.title,
      heading,
      text,
    })),
  ),
)

const known = (term: string) => engine.search(term).length > 0

const BEFORE = 24
const LENGTH = 200

function excerpt(text: string, words: string[]) {
  const lower = text.toLowerCase()
  const at = Math.min(
    ...words.map((word) => lower.indexOf(word)).filter((at) => at >= 0),
  )
  if (at === Infinity || at <= BEFORE) return text.slice(0, LENGTH)
  const space = text.indexOf(' ', at - BEFORE)
  const start = space < 0 || space > at ? at : space + 1
  return `… ${text.slice(start, start + LENGTH)}`
}

export function search(query: string, limit = 20): Result[] {
  const typed = wordsOf(query.toLowerCase())
  const telling = typed.filter((word) => !FILLER.has(word))
  const queries = (telling.length ? telling : typed).map((term) => ({
    combineWith: 'OR' as const,
    queries: [...new Set([term, stemOf(term)])],
    fuzzy: term.length > 4 && !known(stemOf(term)) && 0.2,
  }))
  const every = engine.search({ combineWith: 'AND', queries })
  const found = every.length
    ? every
    : engine.search({ combineWith: 'OR', queries })
  return found.slice(0, limit).map((hit) => {
    const words = [...new Set([...telling, ...hit.terms])].toSorted(
      (a, b) => b.length - a.length,
    )
    return {
      href: hit.id,
      title: hit.title,
      heading: hit.heading,
      text: excerpt(hit.text, words),
      words,
    }
  })
}
