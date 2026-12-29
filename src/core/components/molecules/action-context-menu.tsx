import type { ReactNode } from 'react'
import { ContextMenu } from '@base-ui/react/context-menu'
import {
  ContextMenuPopup,
  MenuActions,
} from '@memomori-app/shade/core/components/atoms/menu'
import { useIsCompact } from '@memomori-app/shade/core/hooks/use-is-compact'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'

export function ActionContextMenu({
  actions,
  children,
}: {
  actions: MenuAction[]
  children: ReactNode
}) {
  const isCompact = useIsCompact()
  if (isCompact) return <>{children}</>

  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger render={<div className="contents" />}>
        {children}
      </ContextMenu.Trigger>
      <ContextMenuPopup>
        <MenuActions actions={actions} />
      </ContextMenuPopup>
    </ContextMenu.Root>
  )
}
