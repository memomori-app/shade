import { clsx } from 'clsx'
import { Check } from 'lucide-react'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@memomori-app/shade/core/components/atoms/tooltip'
import { COPIED_MS } from '@memomori-app/shade/core/hooks/use-copy-to-clipboard'
import { useDoneAction } from '@memomori-app/shade/core/hooks/use-done-action'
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
        <HoverAction key={action.key} action={action} />
      ))}
    </div>
  )
}

function HoverAction({ action }: { action: MenuAction }) {
  const { label, icon, pending, disabled, onClick, doneLabel } = action
  const { done, run } = useDoneAction(onClick, COPIED_MS, (reset) => reset())

  return (
    <>
      <Tooltip>
        <TooltipTrigger
          render={
            <button
              type="button"
              aria-label={typeof label === 'string' ? label : undefined}
              disabled={disabled}
              className="flex items-center justify-center shrink-0 size-9 rounded text-muted cursor-pointer hover:bg-surface-active/70 hover:text-foreground disabled:opacity-50 disabled:cursor-default"
              onClick={(e) => {
                e.stopPropagation()
                if (disabled) return
                if (doneLabel === undefined) onClick()
                else void run()
              }}
            />
          }
        >
          {pending ? <Spinner size={16} /> : done ? <Check size={16} /> : icon}
        </TooltipTrigger>
        <TooltipContent>{done ? doneLabel : label}</TooltipContent>
      </Tooltip>
      {doneLabel !== undefined && (
        <span role="status" className="sr-only">
          {done && doneLabel}
        </span>
      )}
    </>
  )
}
