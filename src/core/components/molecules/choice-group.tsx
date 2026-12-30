import { useId } from 'react'
import { clsx } from 'clsx'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

export function ChoiceGroup<Value extends string | number>({
  label,
  value,
  options,
  onValueChange,
}: {
  label: string
  value: Value
  options: readonly { value: Value; label: string }[]
  onValueChange: (value: Value) => void
}) {
  const id = useId()

  return (
    <Stack gap={3}>
      <h4 id={`${id}-label`} className="font-medium text-foreground">
        {label}
      </h4>
      <Flex role="radiogroup" aria-labelledby={`${id}-label`} gap={2} wrap>
        {options.map((option) => {
          const selected = option.value === value
          return (
            <label
              key={option.value}
              className={clsx(
                'relative flex h-9 cursor-pointer items-center rounded-md border px-3 text-sm transition-colors has-[:focus-visible]:focus-ring',
                selected
                  ? 'border-selected bg-surface-subtle font-medium text-foreground'
                  : 'border-line text-secondary hover:border-line-hover hover:bg-surface-subtle',
              )}
            >
              <input
                type="radio"
                name={id}
                checked={selected}
                onChange={() => onValueChange(option.value)}
                className="sr-only"
              />
              {option.label}
            </label>
          )
        })}
      </Flex>
    </Stack>
  )
}
