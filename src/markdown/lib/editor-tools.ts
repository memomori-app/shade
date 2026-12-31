import { redo, undo } from '@codemirror/commands'
import type { EditorView } from '@codemirror/view'
import {
  Bold,
  Code,
  ExternalLink,
  Heading,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  Image,
  Italic,
  IndentIncrease,
  Layers2,
  Link,
  List,
  ListOrdered,
  ListTodo,
  Minus,
  Redo2,
  Smile,
  SquareCode,
  Strikethrough,
  Table,
  TextQuote,
  Undo2,
  type LucideIcon,
} from 'lucide-react'
import {
  cycleHeading,
  indentLines,
} from '@memomori-app/shade/markdown/lib/codemirror/format-markdown'
import { insertEmbed } from '@memomori-app/shade/markdown/lib/codemirror/insert-markdown'
import {
  editCommands,
  type EditCommand,
} from '@memomori-app/shade/markdown/lib/codemirror/edit-commands'
import type { ComponentShortcutId } from '@memomori-app/shade/markdown/lib/component-shortcuts'

type Named = { label: string; Icon: LucideIcon }

export type Tool = Named & {
  run: (view: EditorView) => void
  shortcut?: ComponentShortcutId
  keys?: string
}

export type PickerTool = Named & { picker: 'emoji' | 'table' }

export type ToolSubmenu = Named & { items: readonly Tool[] }

export type ToolMenu = Named & { items: readonly (Tool | ToolSubmenu)[] }

const edit = (label: string, Icon: LucideIcon, id: EditCommand): Tool => ({
  label,
  Icon,
  run: editCommands[id],
  shortcut: id,
})

const history =
  (command: (view: EditorView) => boolean) => (view: EditorView) => {
    command(view)
    view.focus()
  }

export const editorTools = {
  undo: { label: 'Undo', Icon: Undo2, run: history(undo), keys: 'Mod-z' },
  redo: { label: 'Redo', Icon: Redo2, run: history(redo), keys: 'Mod-Shift-z' },
  bold: edit('Bold', Bold, 'bold'),
  italic: edit('Italic', Italic, 'italic'),
  strikethrough: edit('Strikethrough', Strikethrough, 'strikethrough'),
  highlight: edit('Highlight', Highlighter, 'highlight'),
  inlineCode: edit('Inline code', Code, 'inlineCode'),
  heading: { label: 'Heading', Icon: Heading, run: cycleHeading },
  heading1: edit('Heading 1', Heading1, 'heading1'),
  heading2: edit('Heading 2', Heading2, 'heading2'),
  heading3: edit('Heading 3', Heading3, 'heading3'),
  bulletList: edit('Bullet list', List, 'bulletList'),
  numberedList: edit('Numbered list', ListOrdered, 'numberedList'),
  taskList: edit('Task list', ListTodo, 'taskList'),
  indent: { label: 'Indent', Icon: IndentIncrease, run: indentLines },
  quote: edit('Quote', TextQuote, 'quote'),
  codeBlock: edit('Code block', SquareCode, 'codeBlock'),
  divider: edit('Divider', Minus, 'divider'),
  link: edit('Link', ExternalLink, 'link'),
  image: edit('Image / Video', Image, 'image'),
  wikilink: edit('Wikilink', Link, 'wikilink'),
  embed: { label: 'Embed', Icon: Layers2, run: insertEmbed },
  emoji: { label: 'Emoji', Icon: Smile, picker: 'emoji' },
  table: { label: 'Table', Icon: Table, picker: 'table' },
} satisfies Record<string, Tool | PickerTool>
