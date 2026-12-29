import { useRef, useState, type RefObject, type ReactNode } from 'react'
import { EditorView } from '@codemirror/view'
import { ContextMenu } from '@base-ui/react/context-menu'
import {
  Table,
  Smile,
  Paintbrush,
  Scissors,
  Copy,
  ClipboardPaste,
} from 'lucide-react'
import {
  MenuItem,
  ContextMenuPopup,
  MenuSeparator,
} from '@memomori-app/shade/core/components/atoms/menu'
import {
  InsertPicker,
  type OpenPicker,
} from '@memomori-app/shade/markdown/components/molecules/insert-picker'
import {
  insertions,
  type Tool,
} from '@memomori-app/shade/markdown/lib/insertions'

export type ClipboardActions = {
  onCut: () => void
  onCopy: () => void
  onPaste: () => void
}

type EditorContextMenuProps = {
  viewRef: RefObject<EditorView | null>
  onFormat?: () => void
  onEmbed?: () => void
  clipboard?: ClipboardActions
  disabled?: boolean
  children: ReactNode
}

const ICON_SIZE = 16

export function EditorContextMenu({
  viewRef,
  onFormat,
  onEmbed,
  clipboard,
  disabled = false,
  children,
}: EditorContextMenuProps) {
  const [overlay, setOverlay] = useState<OpenPicker | null>(null)
  const menuPopupRef = useRef<HTMLDivElement>(null)

  function insertion({ label, Icon, run }: Tool, onInsert?: () => void) {
    const insert = () => {
      if (viewRef.current) run(viewRef.current)
    }
    return (
      <MenuItem onClick={onInsert ?? insert}>
        <Icon size={ICON_SIZE} />
        {label}
      </MenuItem>
    )
  }

  const openOverlay = (kind: 'emoji' | 'table') => () => {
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
            {clipboard && (
              <>
                <MenuItem onClick={clipboard.onCut}>
                  <Scissors size={ICON_SIZE} />
                  Cut
                </MenuItem>
                <MenuItem onClick={clipboard.onCopy}>
                  <Copy size={ICON_SIZE} />
                  Copy
                </MenuItem>
                <MenuItem onClick={clipboard.onPaste}>
                  <ClipboardPaste size={ICON_SIZE} />
                  Paste
                </MenuItem>
                <MenuSeparator />
              </>
            )}
            {insertion(insertions.link)}
            {insertion(insertions.image)}
            <MenuItem onClick={openOverlay('emoji')}>
              <Smile size={ICON_SIZE} />
              Emoji
            </MenuItem>
            <MenuItem onClick={openOverlay('table')}>
              <Table size={ICON_SIZE} />
              Table
            </MenuItem>
            {insertion(insertions.wikilink)}
            {insertion(insertions.embed, onEmbed)}
            {onFormat && (
              <>
                <MenuSeparator />
                <MenuItem onClick={onFormat}>
                  <Paintbrush size={ICON_SIZE} />
                  Format
                </MenuItem>
              </>
            )}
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
