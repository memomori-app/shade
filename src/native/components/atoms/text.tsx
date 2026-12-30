import { Text as BaseText, type TextProps as BaseTextProps } from 'react-native'
import type { Colors } from '@memomori-app/shade/native/lib/colors'
import type { FontWeight } from '@memomori-app/shade/native/lib/fonts'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

type Variant = {
  size: keyof typeof sizes
  color: keyof Colors
  weight?: FontWeight
  uppercase?: boolean
}

const sizes = {
  xs: { fontSize: 12, lineHeight: 16 },
  sm: { fontSize: 14, lineHeight: 20 },
  base: { fontSize: 16, lineHeight: 24 },
  lg: { fontSize: 18, lineHeight: 28 },
}

const variants = {
  title: { size: 'lg', color: 'emphasis', weight: 'semibold' },
  heading: { size: 'base', color: 'emphasis', weight: 'semibold' },
  label: { size: 'sm', color: 'emphasis', weight: 'medium' },
  body: { size: 'sm', color: 'emphasis' },
  item: { size: 'base', color: 'foreground' },
  description: { size: 'sm', color: 'muted' },
  caption: { size: 'xs', color: 'muted' },
  overline: {
    size: 'xs',
    color: 'muted',
    weight: 'semibold',
    uppercase: true,
  },
  error: { size: 'sm', color: 'danger' },
} satisfies Record<string, Variant>

export type TextProps = Omit<BaseTextProps, 'style' | 'numberOfLines'> & {
  variant?: keyof typeof variants
  color?: keyof Colors
  align?: 'center' | 'right'
  strong?: boolean
  numeric?: boolean
  underline?: boolean
  truncate?: boolean
  fill?: boolean
}

export function Text({
  variant = 'body',
  color,
  align,
  strong = false,
  numeric = false,
  underline = false,
  truncate = false,
  fill = false,
  ...props
}: TextProps) {
  const { colors, fonts } = useTheme()
  const type: Variant = variants[variant]
  return (
    <BaseText
      role={
        variant === 'title' || variant === 'heading' ? 'heading' : undefined
      }
      {...props}
      numberOfLines={truncate ? 1 : undefined}
      style={[
        sizes[type.size],
        fonts[strong ? 'semibold' : (type.weight ?? 'regular')],
        { color: colors[color ?? type.color], textAlign: align },
        type.uppercase && { textTransform: 'uppercase', letterSpacing: 1.2 },
        numeric && { fontVariant: ['tabular-nums'] },
        underline && { textDecorationLine: 'underline' },
        truncate && { flexShrink: 1 },
        fill && { flex: 1 },
      ]}
    />
  )
}
