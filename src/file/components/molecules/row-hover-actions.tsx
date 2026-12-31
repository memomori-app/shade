import { clsx } from 'clsx'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@memomori-app/shade/core/components/atoms/tooltip'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'

export function RowHoverActions({
  actions,
  selected = false,
}: {
  actions: MenuAction[]
  selected?: boolean
}) {
  const hoverActions = actions.filter((action) => action.key !== 'edit')
  if (hoverActions.length === 0) return null
  return (
    <div
      className={clsx(
        'pointer-coarse:hidden absolute right-full top-0 bottom-0 flex items-center gap-0.5 pl-2 opacity-0 group-hover/row:opacity-100 group-focus-within/row:opacity-100',
        selected
          ? 'bg-selected-surface'
          : 'bg-surface group-hover/row:bg-surface-hover',
      )}
      onClick={(e) => e.stopPropagation()}
    >
      {hoverActions.map((action) => (
        <Tooltip key={action.key}>
          <TooltipTrigger
            render={
              <button
                type="button"
                aria-label={
                  typeof action.label === 'string' ? action.label : undefined
                }
                disabled={action.disabled}
                className="flex items-center justify-center shrink-0 size-9 rounded text-muted cursor-pointer hover:bg-surface-active/70 hover:text-foreground disabled:opacity-50 disabled:cursor-default"
                onClick={(e) => {
                  e.stopPropagation()
                  if (action.disabled) return
                  action.onClick()
                }}
              />
            }
          >
            {action.pending ? <Spinner size={16} /> : action.icon}
          </TooltipTrigger>
          <TooltipContent>{action.label}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  )
}
