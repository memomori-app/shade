import type { ReactNode, RefObject } from 'react'
import { ContextMenu } from '@base-ui/react/context-menu'
import {
  ContextMenuPopup,
  MenuActions,
  Submenu,
} from '@memomori-app/shade/core/components/atoms/menu'
import type {
  CellCommand,
  CellToolMenu,
} from '@memomori-app/shade/file/lib/csv/editor'

const ICON_SIZE = 16

export function CellMenu({
  menus,
  commands,
  isDisabled,
  inputRef,
  children,
}: {
  menus: readonly CellToolMenu[]
  commands: Record<CellCommand, () => void>
  isDisabled: (command: CellCommand) => boolean
  inputRef: RefObject<HTMLTextAreaElement | null>
  children: ReactNode
}) {
  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger render={<div className="contents" />}>
        {children}
      </ContextMenu.Trigger>
      <ContextMenuPopup finalFocus={inputRef}>
        {menus.map(({ label, Icon, groups }) => (
          <Submenu key={label} label={label} icon={<Icon size={ICON_SIZE} />}>
            <MenuActions
              actions={groups.flatMap((tools, group) =>
                tools.map(({ label, Icon, command, danger }, index) => ({
                  key: command,
                  label,
                  icon: <Icon size={ICON_SIZE} />,
                  danger,
                  disabled: isDisabled(command),
                  separatorBefore: group > 0 && index === 0,
                  onClick: commands[command],
                })),
              )}
            />
          </Submenu>
        ))}
      </ContextMenuPopup>
    </ContextMenu.Root>
  )
}
