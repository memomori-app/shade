const TAIL = 7

const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

export function MiddleTruncate({ text }: { text: string }) {
  const chars = Array.from(graphemes.segment(text), ({ segment }) => segment)
  if (chars.length <= TAIL * 2) {
    return <span className="truncate">{text}</span>
  }

  return (
    <span className="flex min-w-0">
      <span className="sr-only">{text}</span>
      <span aria-hidden className="truncate whitespace-pre">
        {chars.slice(0, -TAIL).join('')}
      </span>
      <span aria-hidden className="shrink-0 whitespace-pre">
        {chars.slice(-TAIL).join('')}
      </span>
    </span>
  )
}
