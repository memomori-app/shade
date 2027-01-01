import { useState } from 'react'
import { Select as BaseSelect } from '@base-ui/react/select'
import { ChevronsUpDown } from 'lucide-react'
import { clsx } from 'clsx'
import {
  fieldTriggerClass,
  popupMotionClass,
  surfaceClass,
} from '@memomori-app/shade/core/components/atoms/surface'
import { useCloseOnBack } from '@memomori-app/shade/core/hooks/use-close-on-back'

const widths = {
  narrow: 'min-w-32',
  default: 'min-w-40',
  fill: 'w-full min-w-40',
}

export type SelectOption<T extends string> = {
  value: T
  label: string
  fontFamily?: string
}

export function Select<T extends string>({
  id,
  value,
  options,
  onValueChange,
  disabled,
  width = 'default',
  link,
  placeholder,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
}: {
  id?: string
  value: T | null
  options: readonly SelectOption<T>[]
  onValueChange: (value: T) => void
  disabled?: boolean
  width?: keyof typeof widths
  link?: string
  placeholder?: string
  'aria-label'?: string
  'aria-labelledby'?: string
}) {
  const [open, setOpen] = useState(false)
  useCloseOnBack(open, () => setOpen(false))
  const selected = options.find((option) => option.value === value)

  return (
    <BaseSelect.Root
      open={open}
      onOpenChange={setOpen}
      items={options}
      value={value}
      disabled={disabled}
      onValueChange={(next) => {
        if (next !== null) onValueChange(next)
      }}
    >
      <BaseSelect.Trigger
        id={id}
        aria-label={ariaLabel ?? link}
        aria-labelledby={ariaLabelledBy}
        className={clsx(
          'cursor-pointer text-sm transition-colors duration-150 select-none',
          'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
          link
            ? 'relative text-muted underline underline-offset-4 hover:text-foreground data-[popup-open]:text-foreground pointer-coarse:after:absolute pointer-coarse:after:-inset-x-1 pointer-coarse:after:-inset-y-1.5'
            : fieldTriggerClass,
          !link && widths[width],
        )}
      >
        {link ?? (
          <>
            <BaseSelect.Value
              placeholder={placeholder}
              className="truncate data-[placeholder]:text-muted"
              style={{ fontFamily: selected?.fontFamily }}
            />
            <BaseSelect.Icon className="flex text-muted">
              <ChevronsUpDown size={14} />
            </BaseSelect.Icon>
          </>
        )}
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner
          className="z-overlay outline-none"
          sideOffset={4}
          align="start"
          alignItemWithTrigger={!link}
        >
          <BaseSelect.Popup
            className={clsx(
              surfaceClass(),
              popupMotionClass,
              'min-w-[max(var(--anchor-width),10rem)] p-1 text-sm data-[side=none]:data-[starting-style]:scale-100 data-[side=none]:data-[starting-style]:opacity-100 data-[side=none]:data-[starting-style]:transition-none',
            )}
          >
            <BaseSelect.List className="max-h-[var(--available-height)] overflow-y-auto">
              {options.map((option) => (
                <BaseSelect.Item
                  key={option.value}
                  value={option.value}
                  style={{ fontFamily: option.fontFamily }}
                  className="flex cursor-pointer items-center rounded px-2 py-1.5 pointer-coarse:px-2.5 pointer-coarse:py-2.5 outline-none select-none text-secondary data-[highlighted]:bg-surface-hover data-[highlighted]:text-foreground data-[selected]:font-medium data-[selected]:text-foreground"
                >
                  <BaseSelect.ItemText>{option.label}</BaseSelect.ItemText>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  )
}
