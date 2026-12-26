import type { ReactNode } from 'react'
import { clsx } from 'clsx'
import { ContextMenu } from '@base-ui/react/context-menu'
import { EllipsisVertical } from 'lucide-react'
import {
  MenuActions,
  ContextMenuPopup,
} from '@memomori-app/shade/core/components/atoms/menu'
import { useIsCompact } from '@memomori-app/shade/core/hooks/use-is-compact'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import { useLongPress } from '@memomori-app/shade/core/hooks/use-long-press'
import { matchesShortcut } from '@memomori-app/shade/file/lib/shortcuts'
import {
  useRowSheet,
  type ActionSource,
} from '@memomori-app/shade/file/state/contexts/row-sheet-context'
import { runnableAction } from '@memomori-app/shade/file/state/domain/list-entry'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'
function ownsItsDefaultAction(target: EventTarget | null): boolean {
  return (
    target instanceof Element &&
    target.closest('input, [role="checkbox"]') !== null
  )
}

export function ItemActionsMenu({
  actions,
  className,
  kebabClassName,
  kebabIconSize,
  selecting,
  editing,
  href,
  tabIndex,
  onSelect,
  onOpen,
  children,
}: {
  actions: MenuAction[]
  className: string
  kebabClassName: string
  kebabIconSize: number
  selecting: boolean
  editing?: boolean
  href?: string
  tabIndex?: number
  onSelect: (shiftKey: boolean) => void
  onOpen: (e: React.MouseEvent) => void
  children: (kebab: ReactNode | null) => ReactNode
}) {
  const isCompact = useIsCompact()
  const sheet = useRowSheet()
  const actionsRef = useLatest(actions)
  const getActions: ActionSource = () => actionsRef.current
  const longPress = useLongPress(() => onSelect(false), { enabled: !editing })

  const handleClick = (e: React.MouseEvent) => {
    if (editing) return
    if (selecting) onSelect(e.shiftKey)
    else onOpen(e)
  }

  const rowCommand = (e: React.KeyboardEvent<HTMLElement>) => {
    const row = e.currentTarget
    if (matchesShortcut(e, 'open') && !href) return () => row.click()
    if (matchesShortcut(e, 'toggleSelect')) return () => onSelect(false)
    if (matchesShortcut(e, 'rename')) return runnableAction(actions, 'edit')
    if (matchesShortcut(e, 'move')) return runnableAction(actions, 'move')
    if (matchesShortcut(e, 'delete') && !selecting)
      return runnableAction(actions, 'delete')
    return undefined
  }

  const handleRowKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (editing || e.target !== e.currentTarget) return
    const run = rowCommand(e)
    if (!run) return
    e.preventDefault()
    run()
  }

  const rowBody = (props: React.HTMLAttributes<HTMLElement>) =>
    href ? (
      <a
        {...props}
        data-row-body=""
        href={href}
        draggable={false}
        tabIndex={tabIndex}
        onKeyDown={handleRowKeyDown}
        onClickCapture={(e) => {
          props.onClickCapture?.(e)
          if (!ownsItsDefaultAction(e.target)) e.preventDefault()
        }}
      />
    ) : (
      <div
        {...props}
        data-row-body=""
        tabIndex={tabIndex}
        role={tabIndex === undefined ? undefined : 'link'}
        onKeyDown={tabIndex === undefined ? undefined : handleRowKeyDown}
      />
    )

  if (actions.length === 0) {
    return rowBody({
      className,
      onClick: handleClick,
      children: children(null),
    })
  }

  if (isCompact) {
    const kebab = (
      <button
        type="button"
        aria-label="More actions"
        className={kebabClassName}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation()
          if (editing) return
          sheet.open(getActions)
        }}
      >
        <EllipsisVertical size={kebabIconSize} />
      </button>
    )

    return rowBody({
      ...longPress.handlers,
      onClick: (e) => {
        if (longPress.triggered) return
        handleClick(e)
      },
      onContextMenu: (e) => e.preventDefault(),
      className: clsx(className, 'select-none [-webkit-touch-callout:none]'),
      children: children(kebab),
    })
  }

  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger
        render={rowBody({
          className,
          onClick: handleClick,
        })}
      >
        {children(null)}
      </ContextMenu.Trigger>
      <ContextMenuPopup>
        <MenuActions actions={actions} />
      </ContextMenuPopup>
    </ContextMenu.Root>
  )
}
