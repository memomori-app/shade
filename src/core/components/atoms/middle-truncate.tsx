const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

export function MiddleTruncate({
  text,
  tail = 7,
}: {
  text: string
  tail?: number
}) {
  const chars = Array.from(graphemes.segment(text), ({ segment }) => segment)
  if (chars.length <= tail * 2) {
    return <span className="truncate">{text}</span>
  }

  return (
    <span className="flex min-w-0">
      <span className="sr-only">{text}</span>
      <span aria-hidden className="truncate whitespace-pre">
        {chars.slice(0, -tail).join('')}
      </span>
      <span aria-hidden className="shrink-0 whitespace-pre">
        {chars.slice(-tail).join('')}
      </span>
    </span>
  )
}
