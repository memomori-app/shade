import { jaroSimilarity } from '@memomori-app/shade/core/utils/jaro'

const JARO_THRESHOLD = 0.75

export const MARK_CLASS =
  'bg-transparent p-0 font-[inherit] font-semibold text-foreground'

function highlightWords(text: string, words: readonly string[]) {
  const wanted = words
    .filter(Boolean)
    .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  if (wanted.length === 0) return text
  const parts = text.split(new RegExp(`(${wanted.join('|')})`, 'gi'))
  return parts.map((part, i) =>
    i % 2 === 0 ? (
      part
    ) : (
      <mark key={i} className={MARK_CLASS}>
        {part}
      </mark>
    ),
  )
}

export function highlightMatch(
  text: string,
  query: string | readonly string[],
) {
  if (typeof query !== 'string') return highlightWords(text, query)
  if (!query) return text

  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx !== -1) {
    const before = text.slice(0, idx)
    const match = text.slice(idx, idx + query.length)
    const after = text.slice(idx + query.length)
    return (
      <>
        {before}
        <mark className={MARK_CLASS}>{match}</mark>
        {after}
      </>
    )
  }

  const queryWords = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (queryWords.length === 0) return text

  const tokens = text.split(/(\s+)/)

  const parts = tokens.map((token, i) => {
    if (/^\s+$/.test(token)) return token

    const lower = token.replace(/[^\w]/g, '').toLowerCase()
    const isMatch =
      lower &&
      queryWords.some((qw) => jaroSimilarity(qw, lower) >= JARO_THRESHOLD)

    if (isMatch) {
      return (
        <mark key={i} className={MARK_CLASS}>
          {token}
        </mark>
      )
    }
    return token
  })

  return <>{parts}</>
}
