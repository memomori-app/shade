import { Switch as BaseSwitch } from '@base-ui/react/switch'
import { clsx } from 'clsx'

export function Switch({
  checked,
  onCheckedChange,
  disabled,
  id,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
}: {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
  id?: string
  'aria-label'?: string
  'aria-labelledby'?: string
}) {
  return (
    <BaseSwitch.Root
      id={id}
      checked={checked}
      disabled={disabled}
      onCheckedChange={onCheckedChange}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      className={clsx(
        'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-line-strong bg-surface-active p-px transition-colors duration-150 cursor-pointer',
        'hover:bg-line-hover data-[checked]:border-selected data-[checked]:bg-primary data-[checked]:hover:bg-primary-hover',
        'pointer-coarse:after:absolute pointer-coarse:after:-inset-x-1 pointer-coarse:after:-inset-y-2.5',
        'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
      )}
    >
      <BaseSwitch.Thumb className="size-4 rounded-full bg-surface-raised shadow-raised data-[checked]:bg-on-primary transition-transform duration-150 data-[checked]:translate-x-4" />
    </BaseSwitch.Root>
  )
}
