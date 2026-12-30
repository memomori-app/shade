import { useRelativeDate } from '@memomori-app/shade/core/hooks/use-relative-date'
import {
  Text,
  type TextProps,
} from '@memomori-app/shade/native/components/atoms/text'

export function Timestamp({
  at,
  empty = 'Never',
  ...props
}: Omit<TextProps, 'children'> & {
  at: number | string | null
  empty?: string
}) {
  return (
    <Text variant="caption" {...props}>
      {useRelativeDate(at, empty)}
    </Text>
  )
}
