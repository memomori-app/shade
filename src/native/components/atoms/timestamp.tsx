import { useEffect, useState } from 'react'
import { formatDate } from '@memomori-app/shade/core/utils/format'
import {
  Text,
  type TextProps,
} from '@memomori-app/shade/native/components/atoms/text'

const TICK_MS = 30_000

export function Timestamp({
  at,
  empty = 'Never',
  ...props
}: Omit<TextProps, 'children'> & {
  at: number | string | null
  empty?: string
}) {
  const [, tick] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => tick((count) => count + 1), TICK_MS)
    return () => clearInterval(timer)
  }, [])

  return (
    <Text variant="caption" {...props}>
      {at === null ? empty : formatDate(new Date(at).getTime())}
    </Text>
  )
}
