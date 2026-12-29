import { View, type ViewProps } from 'react-native'
import type { Gap } from '@memomori-app/shade/core/components/atoms/flex'

const alignments = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  baseline: 'baseline',
} as const

const justifications = {
  center: 'center',
  end: 'flex-end',
  between: 'space-between',
} as const

export type FlexProps = Omit<ViewProps, 'style'> & {
  direction?: 'row' | 'column'
  gap?: Gap
  align?: keyof typeof alignments
  justify?: keyof typeof justifications
  wrap?: boolean
  fill?: boolean
}

export function Flex({
  direction = 'row',
  gap,
  align,
  justify,
  wrap = false,
  fill = false,
  ...props
}: FlexProps) {
  return (
    <View
      {...props}
      style={{
        flexDirection: direction,
        gap: gap && gap * 4,
        alignItems: align && alignments[align],
        justifyContent: justify && justifications[justify],
        flexWrap: wrap ? 'wrap' : 'nowrap',
        flex: fill ? 1 : undefined,
      }}
    />
  )
}
