import {
  useCallback,
  useState,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react'
import { redo, undo } from '@codemirror/commands'
import type { EditorView } from '@codemirror/view'
import { Toolbar } from '@base-ui/react/toolbar'
import { clsx } from 'clsx'
import {
  Bold,
  Code,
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
import { surfaceClass } from '@memomori-app/shade/core/components/atoms/surface'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@memomori-app/shade/core/components/atoms/tooltip'
import { useScrollDirectionVisibility } from '@memomori-app/shade/core/hooks/use-scroll-direction-visibility'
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
} from '@memomori-app/shade/markdown/lib/codemirror/format-markdown'
import { insertInline } from '@memomori-app/shade/markdown/lib/codemirror/insert-markdown'
import { insertions } from '@memomori-app/shade/markdown/lib/insertions'

type Tool = {
  label: string
  Icon: LucideIcon
  run: (view: EditorView) => void
}

function runAndFocus(command: (view: EditorView) => boolean) {
  return (view: EditorView) => {
    command(view)
    view.focus()
  }
}

const PICKER_GAP = 4

const HISTORY: Tool[] = [
  { label: 'Undo', Icon: Undo2, run: runAndFocus(undo) },
  { label: 'Redo', Icon: Redo2, run: runAndFocus(redo) },
]

const INLINE: Tool[] = [
  { label: 'Bold', Icon: Bold, run: (v) => toggleInline(v, 'bold') },
  { label: 'Italic', Icon: Italic, run: (v) => toggleInline(v, 'italic') },
  {
    label: 'Strikethrough',
    Icon: Strikethrough,
    run: (v) => toggleInline(v, 'strikethrough'),
  },
  {
    label: 'Highlight',
    Icon: Highlighter,
    run: (v) => toggleInline(v, 'highlight'),
  },
  { label: 'Inline code', Icon: Code, run: (v) => toggleInline(v, 'code') },
]

const BLOCKS: Tool[] = [
  {
    label: 'Heading 1',
    Icon: Heading1,
    run: (v) => toggleBlock(v, 'heading1'),
  },
  {
    label: 'Heading 2',
    Icon: Heading2,
    run: (v) => toggleBlock(v, 'heading2'),
  },
  {
    label: 'Heading 3',
    Icon: Heading3,
    run: (v) => toggleBlock(v, 'heading3'),
  },
  {
    label: 'Bullet list',
    Icon: List,
    run: (v) => toggleBlock(v, 'bulletList'),
  },
  {
    label: 'Numbered list',
    Icon: ListOrdered,
    run: (v) => toggleBlock(v, 'numberedList'),
  },
  {
    label: 'Task list',
    Icon: ListTodo,
    run: (v) => toggleBlock(v, 'taskList'),
  },
  { label: 'Quote', Icon: TextQuote, run: toggleQuote },
  { label: 'Code block', Icon: SquareCode, run: insertCodeBlock },
  { label: 'Divider', Icon: Minus, run: insertDivider },
]

function ToolButton({
  label,
  Icon,
  onClick,
}: {
  label: string
  Icon: LucideIcon
  onClick: (event: MouseEvent<HTMLElement>) => void
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Toolbar.Button
            render={
              <IconButton label={label} size="toolbar" onClick={onClick}>
                <Icon />
              </IconButton>
            }
          />
        }
      />
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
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
  const closePicker = useCallback(() => setPicker(null), [])
  const visible = useScrollDirectionVisibility(picker !== null)

  const tools = (items: Tool[]): ReactNode =>
    items.map(({ label, Icon, run }) => (
      <ToolButton
        key={label}
        label={label}
        Icon={Icon}
        onClick={() => {
          if (viewRef.current) run(viewRef.current)
        }}
      />
    ))

  function insertion(kind: keyof typeof insertions, onInsert?: () => void) {
    const { label, Icon, before, after } = insertions[kind]
    const insert = () => {
      if (viewRef.current) insertInline(viewRef.current, before, after)
    }
    return <ToolButton label={label} Icon={Icon} onClick={onInsert ?? insert} />
  }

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
      <div className="pointer-events-none sticky bottom-0 z-floating h-0">
        <div
          className={clsx(
            'absolute inset-x-0 bottom-[env(safe-area-inset-bottom)] flex items-center justify-center p-4 transition-[opacity,visibility] duration-200 lg:bottom-0 lg:px-0 lg:py-6',
            besideButton && 'min-h-22 pr-22',
            visible ? 'visible opacity-100' : 'invisible opacity-0',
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
            {tools(BLOCKS)}
            <Separator />
            {insertion('link')}
            {insertion('image')}
            <ToolButton label="Emoji" Icon={Smile} onClick={open('emoji')} />
            <ToolButton label="Table" Icon={Table} onClick={open('table')} />
            {insertion('wikilink')}
            {insertion('embed', onEmbed)}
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
        onClose={closePicker}
      />
    </>
  )
}
