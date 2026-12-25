import type { ComponentProps, ElementType } from 'react'
import { clsx } from 'clsx'

const gaps = {
  0.5: 'gap-0.5',
  1: 'gap-1',
  1.5: 'gap-1.5',
  2: 'gap-2',
  3: 'gap-3',
  4: 'gap-4',
  6: 'gap-6',
  8: 'gap-8',
  12: 'gap-12',
}

export const alignments = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  baseline: 'items-baseline',
}

const justifications = {
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
}

export type Gap = keyof typeof gaps

export type FlexProps = Omit<ComponentProps<'div'>, 'className' | 'style'> & {
  as?: ElementType
  direction?: 'row' | 'column'
  gap?: Gap
  align?: keyof typeof alignments
  justify?: keyof typeof justifications
  wrap?: boolean
  fill?: boolean
}

export function Flex({
  as: Element = 'div',
  direction = 'row',
  gap,
  align,
  justify,
  wrap = false,
  fill = false,
  ...props
}: FlexProps) {
  return (
    <Element
      {...props}
      className={clsx(
        'flex',
        direction === 'column' && 'flex-col',
        gap && gaps[gap],
        align && alignments[align],
        justify && justifications[justify],
        wrap && 'flex-wrap',
        fill && 'flex-1',
      )}
    />
  )
}
