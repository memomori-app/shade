import type { RefObject } from 'react'
import type { EditorView } from '@codemirror/view'
import { flushSync } from 'react-dom'
import { Menu } from '@base-ui/react/menu'
import {
  MenuActions,
  MenuPopup,
} from '@memomori-app/shade/core/components/atoms/menu'
import {
  Sheet,
  SHEET_ICON_SIZE,
  SheetActions,
} from '@memomori-app/shade/core/components/atoms/sheet'
import { useHeldWhileClosed } from '@memomori-app/shade/core/hooks/use-held-while-closed'
import { useIsCompact } from '@memomori-app/shade/core/hooks/use-is-compact'
import type { TableMenuRequest } from '@memomori-app/shade/markdown/lib/codemirror/live-view/live-view'
import {
  toolActions,
  type TableToolGroups,
} from '@memomori-app/shade/markdown/lib/table-tools'

type TableMenuProps = {
  request: TableMenuRequest | null
  viewRef: RefObject<EditorView | null>
  row: TableToolGroups
  column: TableToolGroups
  rowTitle: string
  columnTitle: string
  onClose: () => void
}

const MENU_ICON_SIZE = 16

export function TableMenu({
  request,
  viewRef,
  row,
  column,
  rowTitle,
  columnTitle,
  onClose,
}: TableMenuProps) {
  const isCompact = useIsCompact()
  const open = request !== null
  const shown = useHeldWhileClosed(open, request)
  const groups = shown?.axis === 'column' ? column : row
  const iconSize = isCompact ? SHEET_ICON_SIZE : MENU_ICON_SIZE

  const actions = toolActions(groups, iconSize, viewRef)

  if (isCompact)
    return (
      <Sheet
        side="bottom"
        open={open}
        onOpenChange={(next) => !next && onClose()}
        title={shown?.axis === 'column' ? columnTitle : rowTitle}
      >
        <SheetActions
          actions={actions}
          onSelect={(action) => {
            flushSync(onClose)
            action.onClick()
          }}
        />
      </Sheet>
    )

  return (
    <Menu.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Menu.Portal>
        <Menu.Positioner
          className="z-overlay"
          anchor={shown && { getBoundingClientRect: () => shown.anchor }}
          side="bottom"
          align="start"
          sideOffset={4}
          collisionPadding={8}
        >
          <MenuPopup
            finalFocus={() => {
              viewRef.current?.focus()
              return false
            }}
          >
            <MenuActions actions={actions} />
          </MenuPopup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
