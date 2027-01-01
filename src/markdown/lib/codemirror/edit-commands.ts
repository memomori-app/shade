import type { EditorView, KeyBinding } from '@codemirror/view'
import {
  insertCodeBlock,
  insertDivider,
  toggleBlock,
  toggleInline,
  toggleQuote,
  type BlockStyle,
  type InlineStyle,
} from '@memomori-app/shade/markdown/lib/codemirror/format-markdown'
import { insertInline } from '@memomori-app/shade/markdown/lib/codemirror/insert-markdown'
import { askForLink } from '@memomori-app/shade/markdown/lib/codemirror/insert-link'
import {
  cmBinding,
  type ComponentShortcutId,
} from '@memomori-app/shade/markdown/lib/component-shortcuts'

type Edit = (view: EditorView) => void

const inline =
  (style: InlineStyle): Edit =>
  (view) =>
    toggleInline(view, style)

const block =
  (style: BlockStyle): Edit =>
  (view) =>
    toggleBlock(view, style)

const around =
  (before: string, after: string): Edit =>
  (view) =>
    insertInline(view, before, after)

export type EditCommand = Exclude<ComponentShortcutId, 'format'>

export const editCommands: Record<EditCommand, Edit> = {
  bold: inline('bold'),
  italic: inline('italic'),
  strikethrough: inline('strikethrough'),
  highlight: inline('highlight'),
  inlineCode: inline('code'),
  heading1: block('heading1'),
  heading2: block('heading2'),
  heading3: block('heading3'),
  numberedList: block('numberedList'),
  bulletList: block('bulletList'),
  taskList: block('taskList'),
  quote: toggleQuote,
  codeBlock: insertCodeBlock,
  divider: insertDivider,
  link: askForLink,
  image: around('![', '](url)'),
  wikilink: around('[[', ']]'),
}

export const editKeys: KeyBinding[] = (
  Object.keys(editCommands) as EditCommand[]
).map((id) =>
  cmBinding(id, (view) => {
    if (view.state.readOnly) return false
    editCommands[id](view)
    return true
  }),
)
