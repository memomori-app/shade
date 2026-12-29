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
  MenuItem,
  ContextMenuPopup,
  MenuSeparator,
} from '@memomori-app/shade/core/components/atoms/menu'
import {
  InsertPicker,
  type OpenPicker,
} from '@memomori-app/shade/markdown/components/molecules/insert-picker'
import type {
  PickerTool,
  Tool,
} from '@memomori-app/shade/markdown/lib/editor-tools'

type EditorContextMenuProps = {
  viewRef: RefObject<EditorView | null>
  groups: readonly (readonly (Tool | PickerTool)[])[]
  disabled?: boolean
  children: ReactNode
}

const ICON_SIZE = 16

export function EditorContextMenu({
  viewRef,
  groups,
  disabled = false,
  children,
}: EditorContextMenuProps) {
  const [overlay, setOverlay] = useState<OpenPicker | null>(null)
  const menuPopupRef = useRef<HTMLDivElement>(null)

  const openOverlay = (kind: OpenPicker['kind']) => {
    const { left, top } = menuPopupRef.current!.getBoundingClientRect()
    setOverlay({ kind, x: left, y: top })
  }

  return (
    <>
      <ContextMenu.Root>
        <ContextMenu.Trigger render={<div className="contents" />}>
          {children}
        </ContextMenu.Trigger>
        {!disabled && (
          <ContextMenuPopup render={<div ref={menuPopupRef} />}>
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
