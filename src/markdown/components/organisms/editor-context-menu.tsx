import {
  useRef,
  useState,
  useCallback,
  type RefObject,
  type ReactNode,
} from 'react'
import { EditorView } from '@codemirror/view'
import { ContextMenu } from '@base-ui/react/context-menu'
import {
  Link,
  ExternalLink,
  Image,
  Table,
  Smile,
  Layers2,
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
  insertBlock,
  insertInline,
} from '@memomori-app/shade/markdown/lib/codemirror/insert-markdown'
import { EmojiPickerPanel } from '@memomori-app/shade/core/components/molecules/emoji-picker-panel'
import { TablePickerPanel } from '@memomori-app/shade/core/components/molecules/table-picker-panel'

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

function generateTable(rows: number, cols: number) {
  const header =
    '| ' +
    Array.from({ length: cols }, (_, i) => `Column ${i + 1}`).join(' | ') +
    ' |'
  const separator =
    '| ' + Array.from({ length: cols }, () => '--------').join(' | ') + ' |'
  const dataRow =
    '| ' + Array.from({ length: cols }, () => 'Cell').join('     | ') + '     |'
  const dataRows = Array.from({ length: rows - 1 }, () => dataRow).join('\n')
  return dataRows
    ? `${header}\n${separator}\n${dataRows}`
    : `${header}\n${separator}`
}

export function EditorContextMenu({
  viewRef,
  onFormat,
  onEmbed,
  clipboard,
  disabled = false,
  children,
}: EditorContextMenuProps) {
  const [overlay, setOverlay] = useState<{
    kind: 'emoji' | 'table'
    x: number
    y: number
  } | null>(null)
  const menuPopupRef = useRef<HTMLDivElement>(null)
  const closeOverlay = useCallback(() => setOverlay(null), [])

  const act = (fn: (view: EditorView) => void) => {
    const view = viewRef.current
    if (view) fn(view)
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
            <MenuItem
              onClick={() => act((v) => insertInline(v, '[', '](url)'))}
            >
              <ExternalLink size={ICON_SIZE} />
              Link
            </MenuItem>
            <MenuItem
              onClick={() => act((v) => insertInline(v, '![', '](url)'))}
            >
              <Image size={ICON_SIZE} />
              Image / Video
            </MenuItem>
            <MenuItem onClick={openOverlay('emoji')}>
              <Smile size={ICON_SIZE} />
              Emoji
            </MenuItem>
            <MenuItem onClick={openOverlay('table')}>
              <Table size={ICON_SIZE} />
              Table
            </MenuItem>
            <MenuItem onClick={() => act((v) => insertInline(v, '[[', ']]'))}>
              <Link size={ICON_SIZE} />
              Wikilink
            </MenuItem>
            <MenuItem
              onClick={
                onEmbed ?? (() => act((v) => insertInline(v, '![[', ']]')))
              }
            >
              <Layers2 size={ICON_SIZE} />
              Embed
            </MenuItem>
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

      {overlay?.kind === 'emoji' && (
        <EmojiPickerPanel
          position={overlay}
          onSelect={(emoji) => act((v) => insertInline(v, emoji, ''))}
          onClose={closeOverlay}
        />
      )}
      {overlay?.kind === 'table' && (
        <TablePickerPanel
          position={overlay}
          onSelect={(rows, cols) =>
            act((v) => insertBlock(v, generateTable(rows, cols)))
          }
          onClose={closeOverlay}
        />
      )}
    </>
  )
}
