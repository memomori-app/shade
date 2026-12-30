import { X } from 'lucide-react'
import { clsx } from 'clsx'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@memomori-app/shade/core/components/atoms/tooltip'
import { shortcutRank } from '@memomori-app/shade/core/hooks/use-page-shortcut'
import { usePageShortcut } from '@memomori-app/shade/file/lib/shortcuts'
import {
  runnableAction,
  type SelectionAction,
} from '@memomori-app/shade/file/state/domain/list-entry'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'

function SelectionActionButton({
  action,
  narrow,
}: {
  action: SelectionAction
  narrow: boolean
}) {
  const glyph = action.pending ? <Spinner size={16} /> : action.icon

  if (narrow)
    return (
      <IconButton
        size="toolbar"
        tone={action.danger ? 'danger' : 'muted'}
        label={action.label}
        title={action.label}
        onClick={action.onClick}
        disabled={action.disabled || action.pending}
      >
        {glyph}
      </IconButton>
    )

  if (action.danger) {
    return (
      <Button
        variant="destructive"
        onClick={action.onClick}
        disabled={action.disabled || action.pending}
      >
        {glyph}
        {action.label}
      </Button>
    )
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="outline"
            collapse
            icon={glyph}
            onClick={action.onClick}
            disabled={action.disabled || action.pending}
          />
        }
      >
        {action.label}
      </TooltipTrigger>
      <TooltipContent until="lg">{action.label}</TooltipContent>
    </Tooltip>
  )
}

export function SelectionToolbar({
  count,
  onClear,
  actions,
  fill = false,
  narrow = false,
}: {
  count: number
  onClear: () => void
  actions: SelectionAction[]
  fill?: boolean
  narrow?: boolean
}) {
  usePageShortcut('delete', runnableAction(actions, 'delete'))
  usePageShortcut('dismiss', onClear, shortcutRank.selection)

  return (
    <div
      className={clsx(
        'flex items-center h-9 gap-2 text-lg lg:text-base',
        fill && 'flex-1',
      )}
    >
      <IconButton label="Clear selection" edge="start" onClick={onClear}>
        <X />
      </IconButton>
      <span className="min-w-0 truncate font-normal">{count} selected</span>
      <div className="flex items-center gap-1.5 ml-auto shrink-0">
        {actions.map((action) => (
          <SelectionActionButton
            key={action.key}
            action={action}
            narrow={narrow}
          />
        ))}
      </div>
    </div>
  )
}
