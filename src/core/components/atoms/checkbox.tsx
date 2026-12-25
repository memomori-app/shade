import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox'
import { Check, Minus } from 'lucide-react'
import { clsx } from 'clsx'

export function Checkbox({
  checked,
  indeterminate,
  onCheckedChange,
  disabled,
  label,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
}: {
  checked: boolean
  indeterminate?: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
  label?: string
  'aria-label'?: string
  'aria-labelledby'?: string
}) {
  const checkbox = (
    <BaseCheckbox.Root
      checked={checked}
      indeterminate={indeterminate}
      disabled={disabled}
      onCheckedChange={onCheckedChange}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      className="flex items-center justify-center size-4 p-0 border-[1.5px] border-line-muted rounded-[3px] bg-transparent text-on-primary cursor-pointer hover:border-line-selected data-[checked]:bg-primary data-[checked]:border-line-selected data-[indeterminate]:bg-primary data-[indeterminate]:border-line-selected data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50"
    >
      <BaseCheckbox.Indicator className="flex items-center justify-center">
        {indeterminate ? (
          <Minus size={12} strokeWidth={3} />
        ) : (
          <Check size={12} strokeWidth={3} />
        )}
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  )

  if (!label) return checkbox

  return (
    <label
      className={clsx(
        'flex items-center gap-1.5 text-sm text-muted',
        disabled ? 'cursor-not-allowed' : 'cursor-pointer',
      )}
    >
      {checkbox}
      {label}
    </label>
  )
}
