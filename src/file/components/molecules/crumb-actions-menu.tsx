import { Settings } from 'lucide-react'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { ActionMenu } from '@memomori-app/shade/core/components/molecules/action-menu'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'

export function CrumbActionsMenu({
  actions,
  title,
  label,
}: {
  actions: MenuAction[]
  title: string
  label: string
}) {
  if (actions.length === 0) return null

  return (
    <ActionMenu
      actions={actions}
      title={title}
      trigger={
        <IconButton size="toolbar" tone="muted" label={label} title={label} />
      }
      triggerContent={<Settings size={16} />}
    />
  )
}
