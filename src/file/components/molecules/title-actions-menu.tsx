import { Settings } from 'lucide-react'
import { MiddleTruncate } from '@memomori-app/shade/core/components/atoms/middle-truncate'
import { ActionMenu } from '@memomori-app/shade/core/components/molecules/action-menu'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'

function Title({ text }: { text: string }) {
  return (
    <span className="flex min-w-0 text-base font-semibold text-foreground leading-tight">
      <MiddleTruncate text={text} />
    </span>
  )
}

export function TitleActionsMenu({
  title,
  actions,
  label,
}: {
  title: string
  actions?: MenuAction[]
  label: string
}) {
  if (!actions || actions.length === 0) {
    return <Title text={title} />
  }

  return (
    <ActionMenu
      actions={actions}
      title={title}
      trigger={
        <button
          type="button"
          aria-haspopup="menu"
          className="flex items-center gap-1 min-w-0 max-w-full p-0 rounded bg-transparent border-none cursor-pointer active:bg-surface-hover"
        />
      }
      triggerContent={
        <>
          <Title text={title} />
          <span className="sr-only">{`, ${label}`}</span>
          <Settings size={18} className="shrink-0 text-muted" />
        </>
      }
    />
  )
}
