import type { ReactNode } from 'react'
import { ListOptionButton } from '@memomori-app/shade/core/components/atoms/list-option-button'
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
    <ListOptionButton
      active={active}
      onActivate={onActivate}
      onPick={onPick}
      option={option}
    >
      <span className="flex items-center gap-2 w-full min-w-0">
        <span className="flex shrink-0 text-faint">{icon}</span>
        <span className="min-w-0 flex-1 truncate text-sm text-foreground">
          {label}
        </span>
        <span className="shrink-0 text-xs tabular-nums text-faint">
          {detail}
        </span>
      </span>
    </ListOptionButton>
  )
}
