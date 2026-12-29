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
import { ShortcutKeys } from '@memomori-app/shade/core/components/molecules/shortcut-keys'
import { useKeybindings } from '@memomori-app/shade/core/hooks/use-keybindings'
import { withKeys } from '@memomori-app/shade/core/lib/shortcuts'
import {
  InsertPicker,
  type OpenPicker,
} from '@memomori-app/shade/markdown/components/molecules/insert-picker'
import { TOOLBAR_ATTR } from '@memomori-app/shade/markdown/lib/codemirror/toolbar-space'
import {
  shortcutBinding,
  type ComponentShortcutId,
} from '@memomori-app/shade/markdown/lib/component-shortcuts'
import {
  editTool,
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
  { label: 'Undo', Icon: Undo2, run: runAndFocus(undo), keys: 'Mod-z' },
  { label: 'Redo', Icon: Redo2, run: runAndFocus(redo), keys: 'Mod-Shift-z' },
]

const INLINE: Tool[] = [
  editTool('Bold', Bold, 'bold'),
  editTool('Italic', Italic, 'italic'),
  editTool('Strikethrough', Strikethrough, 'strikethrough'),
  editTool('Highlight', Highlighter, 'highlight'),
  editTool('Inline code', Code, 'inlineCode'),
]

const HEADINGS: Tool[] = [
  editTool('Heading 1', Heading1, 'heading1'),
  editTool('Heading 2', Heading2, 'heading2'),
  editTool('Heading 3', Heading3, 'heading3'),
]

const LISTS: Tool[] = [
  editTool('Bullet list', List, 'bulletList'),
  editTool('Numbered list', ListOrdered, 'numberedList'),
  editTool('Task list', ListTodo, 'taskList'),
]

const BLOCKS: Tool[] = [
  editTool('Quote', TextQuote, 'quote'),
  editTool('Code block', SquareCode, 'codeBlock'),
  editTool('Divider', Minus, 'divider'),
]

function useToolKeys(shortcut?: ComponentShortcutId, keys?: string) {
  const bindings = useKeybindings()
  return shortcut ? shortcutBinding(shortcut, bindings)[0] : keys
}

function ToolItem({
  tool: { label, Icon, run, shortcut, keys },
  viewRef,
}: {
  tool: Tool
  viewRef: RefObject<EditorView | null>
}) {
  const combo = useToolKeys(shortcut, keys)
  return (
    <MenuItem
      onClick={() => {
        if (viewRef.current) run(viewRef.current)
      }}
    >
      <Icon size={16} />
      {label}
      {combo && (
        <span className="ml-auto pl-4">
          <ShortcutKeys keys={[combo]} />
        </span>
      )}
    </MenuItem>
  )
}

function ToolButton({
  label,
  Icon,
  onClick,
  opensMenu = false,
  shortcut,
  keys,
}: Pick<Tool, 'label' | 'Icon' | 'shortcut' | 'keys'> & {
  onClick?: (event: MouseEvent<HTMLElement>) => void
  opensMenu?: boolean
}) {
  const combo = useToolKeys(shortcut, keys)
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
      <TooltipContent side="top">{withKeys(label, combo)}</TooltipContent>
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
              <ToolItem key={item.label} tool={item} viewRef={viewRef} />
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

  function tool({ run, ...props }: Tool, onPress?: () => void) {
    const runOnView = () => {
      if (viewRef.current) run(viewRef.current)
    }
    return (
      <ToolButton key={props.label} {...props} onClick={onPress ?? runOnView} />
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
        className="pointer-events-none sticky bottom-0 z-floating -mt-1 shrink-0 pb-[env(safe-area-inset-bottom)] lg:pb-0"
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
                  shortcut="format"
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
