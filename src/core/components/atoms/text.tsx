import type { ComponentProps, ElementType } from 'react'
import { clsx } from 'clsx'

const variants = {
  title: 'text-lg font-semibold text-foreground',
  heading: 'text-base font-semibold text-foreground',
  label: 'text-sm font-medium text-foreground',
  body: 'text-sm text-foreground',
  description: 'text-sm text-muted',
  caption: 'text-xs text-muted',
  overline: 'text-xs font-semibold uppercase tracking-widest text-muted',
  error: 'text-sm text-danger',
}

export function Text({
  as: Element = 'p',
  variant = 'body',
  strong = false,
  numeric = false,
  truncate = false,
  ...props
}: Omit<ComponentProps<'p'>, 'className' | 'style'> & {
  as?: ElementType
  variant?: keyof typeof variants
  strong?: boolean
  numeric?: boolean
  truncate?: boolean
}) {
  return (
    <Element
      {...props}
      className={clsx(
        variants[variant],
        strong && 'font-semibold',
        numeric && 'tabular-nums',
        truncate && 'block truncate',
      )}
    />
  )
}
