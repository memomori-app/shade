import { useRelativeDate } from '@memomori-app/shade/core/hooks/use-relative-date'
import { formatMediumDateTime } from '@memomori-app/shade/core/utils/format'

export function Timestamp({
  at,
  empty = 'Never',
}: {
  at: number | string | null
  empty?: string
}) {
  const text = useRelativeDate(at, empty)
  if (at === null) return text

  const iso = new Date(at).toISOString()
  return (
    <time dateTime={iso} title={formatMediumDateTime(iso)}>
      {text}
    </time>
  )
}
