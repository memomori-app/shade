import {
  Fragment,
  useRef,
  useState,
  type RefObject,
  type ReactNode,
} from 'react'
import { EditorView } from '@codemirror/view'
import { ContextMenu } from '@base-ui/react/context-menu'
import {
  MenuActions,
  MenuItem,
  ContextMenuPopup,
  MenuSeparator,
  Submenu,
} from '@memomori-app/shade/core/components/atoms/menu'
import {
  InsertPicker,
  type OpenPicker,
} from '@memomori-app/shade/markdown/components/molecules/insert-picker'
import { activeCell } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'
import {
  toolActions,
  type TableToolMenu,
} from '@memomori-app/shade/markdown/lib/table-tools'
import type {
  PickerTool,
  Tool,
} from '@memomori-app/shade/markdown/lib/editor-tools'

type EditorContextMenuProps = {
  viewRef: RefObject<EditorView | null>
  groups: readonly (readonly (Tool | PickerTool)[])[]
  tableMenus?: readonly TableToolMenu[]
  disabled?: boolean
  children: ReactNode
}

const ICON_SIZE = 16

export function EditorContextMenu({
  viewRef,
  groups,
  tableMenus = [],
  disabled = false,
  children,
}: EditorContextMenuProps) {
  const [overlay, setOverlay] = useState<OpenPicker | null>(null)
  const [inTable, setInTable] = useState(false)
  const menuPopupRef = useRef<HTMLDivElement>(null)

  const openOverlay = (kind: OpenPicker['kind']) => {
    const { left, top } = menuPopupRef.current!.getBoundingClientRect()
    setOverlay({ kind, x: left, y: top })
  }

  return (
    <>
      <ContextMenu.Root
        disabled={disabled}
        onOpenChange={(open) => {
          const view = viewRef.current
          if (open)
            setInTable(
              tableMenus.length > 0 &&
                view !== null &&
                activeCell(view.state) !== null,
            )
        }}
      >
        <ContextMenu.Trigger render={<div className="contents" />}>
          {children}
        </ContextMenu.Trigger>
        {!disabled && (
          <ContextMenuPopup render={<div ref={menuPopupRef} />}>
            {inTable && (
              <>
                {tableMenus.map(({ label, Icon, groups }) => (
                  <Submenu
                    key={label}
                    label={label}
                    icon={<Icon size={ICON_SIZE} />}
                  >
                    <MenuActions
                      actions={toolActions(groups, ICON_SIZE, viewRef)}
                    />
                  </Submenu>
                ))}
                <MenuSeparator />
              </>
            )}
            {groups.map((tools, index) => (
              <Fragment key={index}>
                {index > 0 && <MenuSeparator />}
                {tools.map((tool) => (
                  <MenuItem
                    key={tool.label}
                    onClick={() => {
                      if ('picker' in tool) openOverlay(tool.picker)
                      else if (viewRef.current) tool.run(viewRef.current)
                    }}
                  >
                    <tool.Icon size={ICON_SIZE} />
                    {tool.label}
                  </MenuItem>
                ))}
              </Fragment>
            ))}
          </ContextMenuPopup>
        )}
      </ContextMenu.Root>

      <InsertPicker
        picker={overlay}
        viewRef={viewRef}
        onClose={() => setOverlay(null)}
      />
    </>
  )
}
