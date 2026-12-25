import { Fragment, type ComponentProps } from 'react'
import { ContextMenu } from '@base-ui/react/context-menu'
import { Menu } from '@base-ui/react/menu'
import { clsx } from 'clsx'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'
import { surfaceClass } from '@memomori-app/shade/core/components/atoms/surface'

export function MenuPopup(
  props: Omit<ComponentProps<typeof Menu.Popup>, 'className'>,
) {
  return (
    <Menu.Popup
      className={clsx(surfaceClass(), 'min-w-44 p-1 text-sm')}
      {...props}
    />
  )
}

export function ContextMenuPopup(props: ComponentProps<typeof MenuPopup>) {
  return (
    <ContextMenu.Portal>
      <ContextMenu.Positioner className="z-overlay" sideOffset={4}>
        <MenuPopup {...props} />
      </ContextMenu.Positioner>
    </ContextMenu.Portal>
  )
}

export function MenuItem({
  danger,
  ...props
}: Omit<ComponentProps<typeof Menu.Item>, 'className'> & { danger?: boolean }) {
  return (
    <Menu.Item
      className={clsx(
        'flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 outline-none select-none data-[highlighted]:bg-surface-hover data-[disabled]:cursor-default data-[disabled]:opacity-50',
        danger && 'text-danger',
      )}
      {...props}
    />
  )
}

export function MenuSeparator() {
  return <Menu.Separator className="my-1 h-px bg-surface-active" />
}

export function MenuActions({ actions }: { actions: readonly MenuAction[] }) {
  return actions.map((action) => (
    <Fragment key={action.key}>
      {action.separatorBefore && <MenuSeparator />}
      <MenuItem
        danger={action.danger}
        disabled={action.disabled}
        onClick={action.onClick}
      >
        {action.pending ? <Spinner size={16} /> : action.icon}
        {action.label}
        {action.trailing}
      </MenuItem>
    </Fragment>
  ))
}
