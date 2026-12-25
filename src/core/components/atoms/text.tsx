import type { ComponentProps, ElementType } from 'react'
import { clsx } from 'clsx'

const variants = {
  title: 'text-lg font-semibold text-emphasis',
  heading: 'text-base font-semibold text-emphasis',
  label: 'text-sm font-medium text-emphasis',
  body: 'text-sm text-emphasis',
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
