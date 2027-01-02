import {
  insertCompletionText,
  type CompletionContext,
  type CompletionResult,
} from '@codemirror/autocomplete'
import { syntaxTree } from '@codemirror/language'
import type { Extension } from '@codemirror/state'
import type { EditorView } from '@codemirror/view'
import { askForEmoji } from '@memomori-app/shade/markdown/lib/codemirror/insert-emoji'
import { insertTable } from '@memomori-app/shade/markdown/lib/codemirror/insert-markdown'
import { isOpaque } from '@memomori-app/shade/markdown/lib/codemirror/live-view/inline'
import { literalAt } from '@memomori-app/shade/markdown/lib/codemirror/live-view/written-block'
import { tableAt } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'
import {
  noteCompletion,
  type CompletionRow,
} from '@memomori-app/shade/markdown/lib/codemirror/note-completion'
import type {
  PickerTool,
  Tool,
  ToolSubmenu,
} from '@memomori-app/shade/markdown/lib/editor-tools'

const COMMAND_RE = /^[ \t]*[/／]([\p{L}\p{N} ]*)$/u
const INLINE_RE =
  /(?<=^|[\s\p{scx=Han}\p{scx=Hiragana}\p{scx=Katakana}])[/／]([\p{L}\p{N}]+)$/u
const TABLE_SIZE = 3

type SlashTool = Tool | PickerTool

const pickers: Record<PickerTool['picker'], (view: EditorView) => void> = {
  emoji: askForEmoji,
  table: (view) => insertTable(view, TABLE_SIZE, TABLE_SIZE),
}

const runOf = (tool: SlashTool) =>
  'picker' in tool ? pickers[tool.picker] : tool.run

const fitsInText = (item: SlashTool | ToolSubmenu) =>
  'picker' in item && item.picker === 'emoji'

function toolsIn({ items }: SlashMenu): SlashTool[] {
  return items.flatMap((item) =>
    'items' in item
      ? item.items.map((tool) => ({
          ...tool,
          label: `${item.label}: ${tool.label}`,
        }))
      : [item],
  )
}

function completionsOf(menus: readonly SlashMenu[]): CompletionRow[] {
  return menus.flatMap((menu, rank) => {
    const section = { name: menu.label, rank }
    return toolsIn(menu).map(
      (tool, index): CompletionRow => ({
        label: tool.label,
        Icon: tool.Icon,
        section,
        boost: -index,
        apply(view, _completion, from, to) {
          view.dispatch({
            ...insertCompletionText(view.state, '', from - 1, to),
            userEvent: 'input.complete',
          })
          runOf(tool)(view)
        },
      }),
    )
  })
}

const wordsOf = (label: string) =>
  ` ${label.toLowerCase()}`.replace(/[^\p{L}\p{N}]+/gu, ' ')

const startingWith = (rows: CompletionRow[], query: string) =>
  rows.filter(({ label }) => wordsOf(label).includes(` ${query}`))

function bestFor(rows: CompletionRow[], query: string) {
  const starting = startingWith(rows, query)
  return starting.length > 0 ? starting : rows
}

export type SlashMenu = {
  label: string
  items: readonly (SlashTool | ToolSubmenu)[]
}

type SlashMenus = readonly SlashMenu[]

export function slashMenu(menus: SlashMenus | (() => SlashMenus)): Extension {
  const read = typeof menus === 'function' ? menus : () => menus
  return noteCompletion.of(
    ({ state, pos }: CompletionContext): CompletionResult | null => {
      const line = state.doc.lineAt(pos)
      const command =
        pos === line.to && !tableAt(state, pos)
          ? COMMAND_RE.exec(line.text)
          : null
      const typed =
        command ?? INLINE_RE.exec(line.text.slice(0, pos - line.from))
      if (!typed) return null
      const from = pos - typed[1]!.length
      if (isOpaque(syntaxTree(state), command ? line.from : from)) return null
      if (literalAt(state, pos)) return null
      const query = typed[1]!.trim().toLowerCase()
      if (command)
        return { from, options: bestFor(completionsOf(read()), query) }
      const inline = read().map((menu) => ({
        ...menu,
        items: menu.items.filter(fitsInText),
      }))
      const options = startingWith(completionsOf(inline), query)
      return options.length > 0 ? { from, options } : null
    },
  )
}
