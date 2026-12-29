import { useState, type MouseEvent, type RefObject } from 'react'
import { redo, undo } from '@codemirror/commands'
import type { EditorView } from '@codemirror/view'
import { Menu } from '@base-ui/react/menu'
import { Toolbar } from '@base-ui/react/toolbar'
import { clsx } from 'clsx'
import {
  Bold,
  Code,
  Heading,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  Italic,
  List,
  ListOrdered,
  ListTodo,
  Minus,
  Paintbrush,
  Redo2,
  Smile,
  SquareCode,
  Strikethrough,
  Table,
  TextQuote,
  Undo2,
  type LucideIcon,
} from 'lucide-react'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import {
  MenuItem,
  MenuPopup,
} from '@memomori-app/shade/core/components/atoms/menu'
import { surfaceClass } from '@memomori-app/shade/core/components/atoms/surface'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@memomori-app/shade/core/components/atoms/tooltip'
import {
  InsertPicker,
  type OpenPicker,
} from '@memomori-app/shade/markdown/components/molecules/insert-picker'
import {
  insertCodeBlock,
  insertDivider,
  toggleBlock,
  toggleInline,
  toggleQuote,
  type BlockStyle,
  type InlineStyle,
} from '@memomori-app/shade/markdown/lib/codemirror/format-markdown'
import { TOOLBAR_ATTR } from '@memomori-app/shade/markdown/lib/codemirror/toolbar-space'
import {
  insertions,
  type Tool,
} from '@memomori-app/shade/markdown/lib/insertions'

function runAndFocus(command: (view: EditorView) => boolean) {
  return (view: EditorView) => {
    command(view)
    view.focus()
  }
}

const PICKER_GAP = 4
const MENU_GAP = 8

const HISTORY: Tool[] = [
  { label: 'Undo', Icon: Undo2, run: runAndFocus(undo) },
  { label: 'Redo', Icon: Redo2, run: runAndFocus(redo) },
]

const inline = (label: string, Icon: LucideIcon, style: InlineStyle): Tool => ({
  label,
  Icon,
  run: (view) => toggleInline(view, style),
})

const block = (label: string, Icon: LucideIcon, style: BlockStyle): Tool => ({
  label,
  Icon,
  run: (view) => toggleBlock(view, style),
})

const INLINE: Tool[] = [
  inline('Bold', Bold, 'bold'),
  inline('Italic', Italic, 'italic'),
  inline('Strikethrough', Strikethrough, 'strikethrough'),
  inline('Highlight', Highlighter, 'highlight'),
  inline('Inline code', Code, 'code'),
]

const HEADINGS: Tool[] = [
  block('Heading 1', Heading1, 'heading1'),
  block('Heading 2', Heading2, 'heading2'),
  block('Heading 3', Heading3, 'heading3'),
]

const LISTS: Tool[] = [
  block('Bullet list', List, 'bulletList'),
  block('Numbered list', ListOrdered, 'numberedList'),
  block('Task list', ListTodo, 'taskList'),
]

const BLOCKS: Tool[] = [
  { label: 'Quote', Icon: TextQuote, run: toggleQuote },
  { label: 'Code block', Icon: SquareCode, run: insertCodeBlock },
  { label: 'Divider', Icon: Minus, run: insertDivider },
]

function ToolButton({
  label,
  Icon,
  onClick,
  opensMenu = false,
}: {
  label: string
  Icon: LucideIcon
  onClick?: (event: MouseEvent<HTMLElement>) => void
  opensMenu?: boolean
}) {
  const button = (
    <IconButton label={label} size="toolbar" onClick={onClick}>
      <Icon />
    </IconButton>
  )
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Toolbar.Button
            render={opensMenu ? <Menu.Trigger render={button} /> : button}
          />
        }
      />
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  )
}

function ToolMenu({
  label,
  Icon,
  items,
  viewRef,
}: {
  label: string
  Icon: LucideIcon
  items: Tool[]
  viewRef: RefObject<EditorView | null>
}) {
  return (
    <Menu.Root modal={false}>
      <ToolButton label={label} Icon={Icon} opensMenu />
      <Menu.Portal>
        <Menu.Positioner
          className="z-overlay"
          side="top"
          sideOffset={MENU_GAP}
          align="start"
          collisionPadding={8}
        >
          <MenuPopup
            finalFocus={() => {
              viewRef.current?.focus()
              return false
            }}
          >
            {items.map((item) => (
              <MenuItem
                key={item.label}
                onClick={() => {
                  if (viewRef.current) item.run(viewRef.current)
                }}
              >
                <item.Icon size={16} />
                {item.label}
              </MenuItem>
            ))}
          </MenuPopup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}

function Separator() {
  return <Toolbar.Separator className="mx-1 h-5 w-px shrink-0 bg-line" />
}

export function EditorToolbar({
  viewRef,
  onFormat,
  onEmbed,
  besideButton = false,
}: {
  viewRef: RefObject<EditorView | null>
  onFormat?: () => void
  onEmbed?: () => void
  besideButton?: boolean
}) {
  const [picker, setPicker] = useState<OpenPicker | null>(null)

  function tool({ label, Icon, run }: Tool, onPress?: () => void) {
    const runOnView = () => {
      if (viewRef.current) run(viewRef.current)
    }
    return (
      <ToolButton
        key={label}
        label={label}
        Icon={Icon}
        onClick={onPress ?? runOnView}
      />
    )
  }

  const tools = (items: Tool[]) => items.map((item) => tool(item))

  const open =
    (kind: OpenPicker['kind']) => (event: MouseEvent<HTMLElement>) => {
      const { currentTarget: button } = event
      const bar = button.closest('[role="toolbar"]') ?? button
      setPicker({
        kind,
        x: button.getBoundingClientRect().left,
        y: bar.getBoundingClientRect().top - PICKER_GAP,
      })
    }

  return (
    <>
      <div
        {...{ [TOOLBAR_ATTR]: '' }}
        className="pointer-events-none sticky bottom-0 z-floating -mt-2 shrink-0 pb-[env(safe-area-inset-bottom)] lg:-mt-4 lg:pb-0"
      >
        <div
          className={clsx(
            'flex items-center justify-center p-4 lg:px-0 lg:py-6',
            besideButton && 'min-h-22 pr-22',
          )}
        >
          <Toolbar.Root
            aria-label="Formatting"
            onMouseDown={(event) => event.preventDefault()}
            className={clsx(
              surfaceClass(),
              'pointer-events-auto flex max-w-full items-center overflow-x-auto overscroll-x-contain p-1 [scrollbar-width:none] pointer-coarse:gap-3 pointer-coarse:px-2.5',
            )}
          >
            {tools(HISTORY)}
            <Separator />
            {tools(INLINE)}
            <Separator />
            <ToolMenu
              label="Heading"
              Icon={Heading}
              items={HEADINGS}
              viewRef={viewRef}
            />
            <ToolMenu
              label="List"
              Icon={List}
              items={LISTS}
              viewRef={viewRef}
            />
            {tools(BLOCKS)}
            <Separator />
            {tool(insertions.link)}
            {tool(insertions.image)}
            <ToolButton label="Emoji" Icon={Smile} onClick={open('emoji')} />
            <ToolButton label="Table" Icon={Table} onClick={open('table')} />
            {tool(insertions.wikilink)}
            {tool(insertions.embed, onEmbed)}
            {onFormat && (
              <>
                <Separator />
                <ToolButton
                  label="Format"
                  Icon={Paintbrush}
                  onClick={onFormat}
                />
              </>
            )}
          </Toolbar.Root>
        </div>
      </div>
      <InsertPicker
        picker={picker}
        viewRef={viewRef}
        side="top"
        onClose={() => setPicker(null)}
      />
    </>
  )
}
