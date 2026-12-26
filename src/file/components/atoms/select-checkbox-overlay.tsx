import { clsx } from 'clsx'
import { Checkbox } from '@memomori-app/shade/core/components/atoms/checkbox'

export function SelectCheckboxOverlay({
  label,
  selected,
  selecting,
  onToggle,
  onShiftToggle,
  className,
}: {
  label: string
  selected: boolean
  selecting: boolean
  onToggle: () => void
  onShiftToggle?: () => void
  className?: string
}) {
  return (
    <div
      className={clsx(
        'absolute -left-6 inset-y-0 hidden lg:flex items-center justify-center',
        'opacity-0',
        className,
        selecting && 'opacity-100',
      )}
      onClickCapture={(e) => {
        if (e.shiftKey && onShiftToggle) {
          e.stopPropagation()
          e.preventDefault()
          onShiftToggle()
        }
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <Checkbox
        aria-label={label}
        checked={selected}
        onCheckedChange={onToggle}
      />
    </div>
  )
}
