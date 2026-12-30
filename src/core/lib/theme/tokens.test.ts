import { expect, test } from 'vitest'
import css from './styles.css?raw'

const usedByAppsAlone = ['warning-line', 'warning-surface']

const sources = Object.entries(
  import.meta.glob<string>(['/src/**/*.{ts,tsx,css}', '!/src/**/*.test.*'], {
    query: '?raw',
    import: 'default',
    eager: true,
  }),
)
  .filter(([path]) => !/\.stories\.|\/theme\/styles\.css$/.test(path))
  .map(([, source]) => source)
  .join('\n')

const tokens = [...css.matchAll(/^\s+--theme-([a-z-]+):/gm)].map(
  ([, name]) => name!,
)

test.each(tokens)('something draws with the %s color', (token) => {
  const used = new RegExp(
    `(--theme-|[\\s'":\`](bg|text|border|border-[trblxy]|ring|fill|stroke|outline|divide|decoration)-)${token}(?![\\w-])`,
  ).test(sources)
  expect(used).toBe(!usedByAppsAlone.includes(token))
})

test('every color has a utility class of the same name', () => {
  const classes = [
    ...css.matchAll(/--color-([a-z-]+): var\(--theme-([a-z-]+)\);/g),
  ].map(([, name, token]) => [name, token])
  expect(classes).toEqual(tokens.map((token) => [token, token]))
})

test('every color that the code names is defined', () => {
  const named = [...sources.matchAll(/--theme-([a-z-]+)/g)].map(
    ([, name]) => name!,
  )
  expect(named.filter((name) => !tokens.includes(name))).toEqual([])
})
