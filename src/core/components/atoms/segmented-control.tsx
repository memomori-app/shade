import { useId } from 'react'
import clsx from 'clsx'
import type { SelectOption } from '@memomori-app/shade/core/components/atoms/select'

export function SegmentedControl<T extends string>({
  value,
  options,
  onValueChange,
  'aria-labelledby': labelledBy,
}: {
  value: T
  options: readonly SelectOption<T>[]
  onValueChange: (value: T) => void
  'aria-labelledby'?: string
}) {
  const name = useId()

  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      className="flex shrink-0 rounded-md border border-line p-0.5"
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <label
            key={option.value}
            className={clsx(
              'relative flex h-7 cursor-pointer items-center rounded px-3 text-sm transition-colors has-[:focus-visible]:focus-ring',
              selected
                ? 'bg-surface-active font-medium text-foreground'
                : 'text-secondary hover:bg-surface-subtle',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={selected}
              onChange={() => onValueChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        )
      })}
    </div>
  )
}
