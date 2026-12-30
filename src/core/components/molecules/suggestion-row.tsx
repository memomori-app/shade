import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import type { ListOptionProps } from '@memomori-app/shade/core/hooks/use-list-navigation'

export function SuggestionRow({
  icon,
  label,
  detail,
  active,
  onActivate,
  onPick,
  option,
}: {
  icon: ReactNode
  label: string
  detail: string
  active: boolean
  onActivate: () => void
  onPick: () => void
  option?: ListOptionProps
}) {
  return (
    <button
      type="button"
      {...option}
      onMouseEnter={onActivate}
      onFocus={onActivate}
      onClick={onPick}
      className={clsx(
        'flex items-center gap-2 w-full px-3 py-2 rounded-lg border-none text-left font-[inherit] cursor-pointer transition-colors duration-150',
        active ? 'bg-surface-hover' : 'bg-transparent',
      )}
    >
      <span className="flex shrink-0 text-faint">{icon}</span>
      <span className="min-w-0 flex-1 truncate text-sm text-foreground">
        {label}
      </span>
      <span className="shrink-0 text-xs tabular-nums text-faint">{detail}</span>
    </button>
  )
}
