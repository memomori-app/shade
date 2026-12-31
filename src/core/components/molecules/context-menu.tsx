import type { ReactNode } from 'react'
import { ContextMenu as BaseContextMenu } from '@base-ui/react/context-menu'
import {
  ContextMenuPopup,
  MenuActions,
} from '@memomori-app/shade/core/components/atoms/menu'
import { useIsCompact } from '@memomori-app/shade/core/hooks/use-is-compact'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'

export function ContextMenu({
  actions,
  children,
}: {
  actions: MenuAction[]
  children: ReactNode
}) {
  const isCompact = useIsCompact()
  if (isCompact) return <>{children}</>

  return (
    <BaseContextMenu.Root>
      <BaseContextMenu.Trigger render={<div className="contents" />}>
        {children}
      </BaseContextMenu.Trigger>
      <ContextMenuPopup>
        <MenuActions actions={actions} />
      </ContextMenuPopup>
    </BaseContextMenu.Root>
  )
}
