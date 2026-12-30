import type { ReactNode } from 'react'
import { clsx } from 'clsx'
import type { ListOptionProps } from '@memomori-app/shade/core/hooks/use-list-navigation'

export function ListOptionButton({
  active,
  onActivate,
  onPick,
  option,
  children,
}: {
  active: boolean
  onActivate: () => void
  onPick: () => void
  option?: ListOptionProps
  children: ReactNode
}) {
  return (
    <button
      type="button"
      {...option}
      onMouseMove={() => {
        if (!active) onActivate()
      }}
      onFocus={onActivate}
      onClick={onPick}
      className={clsx(
        'flex flex-col gap-1 w-full px-3 py-2 rounded-lg border-none text-left font-[inherit] cursor-pointer transition-colors duration-150',
        active ? 'bg-surface-hover' : 'bg-transparent',
      )}
    >
      {children}
    </button>
  )
}
