import { useState, type ReactNode } from 'react'
import { clsx } from 'clsx'
import { ContextMenu } from '@base-ui/react/context-menu'
import { CircleCheck } from 'lucide-react'
import {
  MenuActions,
  ContextMenuPopup,
} from '@memomori-app/shade/core/components/atoms/menu'
import {
  useIsCompact,
  useIsTouchDevice,
} from '@memomori-app/shade/core/hooks/use-is-compact'
import { useLongPress } from '@memomori-app/shade/core/hooks/use-long-press'
import { matchesShortcut } from '@memomori-app/shade/file/lib/shortcuts'
import { runnableAction } from '@memomori-app/shade/file/state/domain/list-entry'
import {
  joinMenuGroups,
  type MenuAction,
} from '@memomori-app/shade/core/lib/menu-action'

function ownsItsDefaultAction(target: EventTarget | null): boolean {
  return (
    target instanceof Element &&
    target.closest('input, [role="checkbox"]') !== null
  )
}

export function ItemActionsMenu({
  actions,
  className,
  height,
  selectable = false,
  selecting,
  editing,
  current,
  href,
  tabIndex,
  onSelect,
  onOpen,
  children,
}: {
  actions: MenuAction[]
  className: string
  height?: number
  selectable?: boolean
  selecting: boolean
  editing?: boolean
  current?: boolean
  href?: string
  tabIndex?: number
  onSelect: (shiftKey: boolean) => void
  onOpen: (e: React.MouseEvent) => void
  children: ReactNode
}) {
  const isCompact = useIsCompact()
  const isTouch = useIsTouchDevice()
  const [menuOpen, setMenuOpen] = useState(false)
  const togglesOnHold = isCompact && selecting && !editing
  const longPress = useLongPress(() => onSelect(false), {
    enabled: togglesOnHold,
  })

  const handleClick = (e: React.MouseEvent) => {
    if (editing || menuOpen || longPress.triggered) return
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

  const body = {
    'data-row-body': '',
    'aria-current': current ? ('page' as const) : undefined,
    style: { height },
    tabIndex,
  }
  const rowBody = (props: React.HTMLAttributes<HTMLElement>) =>
    href ? (
      <a
        {...props}
        {...body}
        href={href}
        draggable={false}
        onKeyDown={handleRowKeyDown}
        onClickCapture={(e) => {
          props.onClickCapture?.(e)
          if (!ownsItsDefaultAction(e.target)) e.preventDefault()
        }}
      />
    ) : (
      <div
        {...props}
        {...body}
        role={tabIndex === undefined ? undefined : 'link'}
        onKeyDown={tabIndex === undefined ? undefined : handleRowKeyDown}
      />
    )

  if (actions.length === 0) {
    return rowBody({
      className,
      onClick: handleClick,
      children,
    })
  }

  const menuActions =
    isTouch && selectable && !selecting
      ? joinMenuGroups(
          [
            {
              key: 'select',
              label: 'Select',
              icon: <CircleCheck size={16} />,
              onClick: () => onSelect(false),
            },
          ],
          actions,
        )
      : actions

  return (
    <ContextMenu.Root
      open={menuOpen}
      onOpenChange={setMenuOpen}
      disabled={isCompact && (selecting || editing)}
    >
      <ContextMenu.Trigger
        render={rowBody({
          ...(isCompact && {
            ...longPress.handlers,
            onContextMenu: (e) => e.preventDefault(),
          }),
          className: clsx(
            className,
            isCompact && 'select-none [-webkit-touch-callout:none]',
          ),
          onClick: handleClick,
        })}
      >
        {children}
      </ContextMenu.Trigger>
      <ContextMenuPopup>
        <MenuActions actions={menuActions} />
      </ContextMenuPopup>
    </ContextMenu.Root>
  )
}
