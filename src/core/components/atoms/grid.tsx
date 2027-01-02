import type { ComponentProps, ElementType } from 'react'
import { clsx } from 'clsx'
import {
  alignments,
  type Gap,
} from '@memomori-app/shade/core/components/atoms/flex'
import { rem } from '@memomori-app/shade/core/utils/rem'

const classes = {
  columns: {
    base: 'grid-cols-(--columns)',
    sm: 'sm:grid-cols-(--columns-sm)',
    lg: 'lg:grid-cols-(--columns-lg)',
  },
  'column-gap': {
    base: 'gap-x-(--column-gap)',
    sm: 'sm:gap-x-(--column-gap-sm)',
    lg: 'lg:gap-x-(--column-gap-lg)',
  },
  'row-gap': {
    base: 'gap-y-(--row-gap)',
    sm: 'sm:gap-y-(--row-gap-sm)',
    lg: 'lg:gap-y-(--row-gap-lg)',
  },
}

const breakpoints = ['base', 'sm', 'lg'] as const

type Steps<Value> = { base: Value; sm?: Value; lg?: Value }
type Responsive<Value> = Value | Steps<Value>

type Track = number | 'auto' | 'fill'
type Columns = number | { min: number } | readonly Track[]

function trackSize(track: Track) {
  if (track === 'fill') return 'minmax(0, 1fr)'
  return track === 'auto' ? track : rem(track)
}

function template(columns: Columns) {
  if (typeof columns === 'number') return `repeat(${columns}, minmax(0, 1fr))`
  if ('min' in columns)
    return `repeat(auto-fill, minmax(min(100%, ${rem(columns.min)}), 1fr))`
  return columns.map(trackSize).join(' ')
}

function responsive<Value extends Gap | Columns>(
  property: keyof typeof classes,
  value: Responsive<Value> | undefined,
  format: (value: Value) => string,
) {
  if (value === undefined) return []
  const steps = (
    typeof value === 'object' && 'base' in value ? value : { base: value }
  ) as Steps<Value>
  return breakpoints.flatMap((breakpoint) => {
    const step = steps[breakpoint]
    if (step === undefined) return []
    const suffix = breakpoint === 'base' ? '' : `-${breakpoint}`
    return {
      className: classes[property][breakpoint],
      style: { [`--${property}${suffix}`]: format(step) },
    }
  })
}

type GridProps = Omit<ComponentProps<'div'>, 'className' | 'style'> & {
  as?: ElementType
  columns: Responsive<Columns>
  gap?: Responsive<Gap>
  rowGap?: Responsive<Gap | 0>
  align?: keyof typeof alignments
  fill?: boolean
}

export function Grid({
  as: Element = 'div',
  columns,
  gap,
  rowGap = gap,
  align,
  fill = false,
  ...props
}: GridProps) {
  const steps = [
    ...responsive('columns', columns, template),
    ...responsive('column-gap', gap, rem),
    ...responsive('row-gap', rowGap, rem),
  ]
  return (
    <Element
      {...props}
      className={clsx(
        'grid',
        steps.map((step) => step.className),
        align && alignments[align],
        fill && 'flex-1',
      )}
      style={Object.assign({}, ...steps.map((step) => step.style))}
    />
  )
}
