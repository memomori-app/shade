import type { ReactNode } from 'react'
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
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import { SHEET_ICON_SIZE } from '@memomori-app/shade/core/components/atoms/sheet'
import { useLongPress } from '@memomori-app/shade/core/hooks/use-long-press'
import { matchesShortcut } from '@memomori-app/shade/file/lib/shortcuts'
import {
  useRowSheet,
  type ActionSource,
} from '@memomori-app/shade/file/state/contexts/row-sheet-context'
import { runnableAction } from '@memomori-app/shade/file/state/domain/list-entry'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'

const MENU_ICON_SIZE = 16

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
  title,
  description,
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
  title?: string
  description?: ReactNode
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
  const sheet = useRowSheet()
  const actionsRef = useLatest(actions)
  const selectAction = (iconSize: number): MenuAction => ({
    key: 'select',
    label: 'Select',
    icon: <CircleCheck size={iconSize} />,
    onClick: () => onSelect(false),
  })
  const getActions: ActionSource = () =>
    selectable
      ? [selectAction(SHEET_ICON_SIZE), ...actionsRef.current]
      : actionsRef.current
  const openSheet = () => {
    if (selecting) onSelect(false)
    else sheet.open(getActions, { title, description })
  }
  const longPress = useLongPress(openSheet, { enabled: !editing })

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

  if (isCompact) {
    return rowBody({
      ...longPress.handlers,
      onClick: (e) => {
        if (longPress.triggered) return
        handleClick(e)
      },
      onContextMenu: (e) => {
        e.preventDefault()
        if (!editing && !selecting) openSheet()
      },
      className: clsx(className, 'select-none [-webkit-touch-callout:none]'),
      children,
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
        {children}
      </ContextMenu.Trigger>
      <ContextMenuPopup>
        <MenuActions
          actions={
            isTouch && selectable && !selecting
              ? [selectAction(MENU_ICON_SIZE), ...actions]
              : actions
          }
        />
      </ContextMenuPopup>
    </ContextMenu.Root>
  )
}
