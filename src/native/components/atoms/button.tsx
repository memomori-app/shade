import type { ReactNode } from 'react'
import { Pressable, type PressableProps } from 'react-native'
import { alpha, type Colors } from '@memomori-app/shade/native/lib/colors'
import type { Icon as IconType } from '@memomori-app/shade/native/lib/icon'
import { Spinner } from '@memomori-app/shade/native/components/atoms/spinner'
import { Text } from '@memomori-app/shade/native/components/atoms/text'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

type Variant = {
  content: keyof Colors
  background?: keyof Colors
  pressed?: keyof Colors
  border?: keyof Colors
}

const variants = {
  default: {
    content: 'onPrimary',
    background: 'primary',
    pressed: 'primaryHover',
  },
  destructive: {
    content: 'onDestructive',
    background: 'destructive',
    pressed: 'destructiveHover',
  },
  outline: {
    content: 'foreground',
    background: 'surface',
    pressed: 'surfaceHover',
    border: 'lineStrong',
  },
  ghost: { content: 'foreground' },
} satisfies Record<string, Variant>

const tones = { danger: 'danger', muted: 'muted' } as const

const TOUCH_TARGET = 44

const sizes = {
  default: { height: 36, paddingHorizontal: 16, gap: 8 },
  sm: { height: 32, paddingHorizontal: 12, gap: 6 },
  touch: { height: TOUCH_TARGET, paddingHorizontal: 16, gap: 8 },
  icon: { height: 36, width: 36 },
  'icon-sm': { height: 28, width: 28 },
}

export type ButtonBaseProps = Omit<
  PressableProps,
  'children' | 'style' | 'hitSlop'
> & {
  variant?: keyof typeof variants
  size?: keyof typeof sizes
  tone?: keyof typeof tones
  pill?: boolean
  active?: boolean
  pending?: boolean
  Icon?: IconType
  iconSize?: number
  children?: ReactNode
}

export function ButtonBase({
  variant = 'default',
  size = 'default',
  tone,
  pill = false,
  active = false,
  pending = false,
  disabled = false,
  Icon,
  iconSize = 16,
  children,
  ...props
}: ButtonBaseProps) {
  const { colors } = useTheme()
  const { content, background, pressed, border }: Variant = variants[variant]
  const color = tone ? tones[tone] : content
  const blocked = pending || Boolean(disabled)

  return (
    <Pressable
      role="button"
      {...props}
      aria-busy={pending}
      aria-disabled={blocked}
      disabled={blocked}
      hitSlop={(TOUCH_TARGET - sizes[size].height) / 2}
      style={(state) => {
        const lit = state.pressed || active
        return [
          {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            borderRadius: pill ? 999 : 4,
            opacity: blocked ? 0.5 : 1,
            backgroundColor: background
              ? colors[lit && pressed ? pressed : background]
              : lit
                ? alpha(colors.shade, 0.08)
                : 'transparent',
          },
          border && { borderWidth: 1, borderColor: colors[border] },
          sizes[size],
        ]
      }}
    >
      {pending ? (
        <Spinner color={color} />
      ) : (
        Icon && <Icon size={iconSize} color={colors[color]} />
      )}
      {children !== undefined && (
        <Text variant="label" color={color} truncate>
          {children}
        </Text>
      )}
    </Pressable>
  )
}

export function Button({
  children,
  ...props
}: Omit<ButtonBaseProps, 'size' | 'iconSize' | 'children'> & {
  size?: 'default' | 'sm' | 'touch'
  children: ReactNode
}) {
  return <ButtonBase {...props}>{children}</ButtonBase>
}
