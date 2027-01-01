import {
  insertCompletionText,
  type CompletionContext,
  type CompletionResult,
} from '@codemirror/autocomplete'
import { syntaxTree } from '@codemirror/language'
import type { Extension } from '@codemirror/state'
import type { EditorView } from '@codemirror/view'
import { insertTable } from '@memomori-app/shade/markdown/lib/codemirror/insert-markdown'
import { isOpaque } from '@memomori-app/shade/markdown/lib/codemirror/live-view/inline'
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
const TABLE_SIZE = 3

type TableTool = PickerTool & { picker: 'table' }
type SlashTool = Tool | TableTool

const runOf = (tool: SlashTool) =>
  'picker' in tool
    ? (view: EditorView) => insertTable(view, TABLE_SIZE, TABLE_SIZE)
    : tool.run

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

function bestFor(rows: CompletionRow[], query: string) {
  const starting = rows.filter(({ label }) =>
    wordsOf(label).includes(` ${query}`),
  )
  return starting.length > 0 ? starting : rows
}

export type SlashMenu = {
  label: string
  items: readonly (SlashTool | ToolSubmenu)[]
}

type SlashMenus = readonly SlashMenu[]

export function slashMenu(menus: SlashMenus | (() => SlashMenus)): Extension {
  const fixed = typeof menus === 'function' ? [] : completionsOf(menus)
  const current =
    typeof menus === 'function' ? () => completionsOf(menus()) : () => fixed
  return noteCompletion.of(
    ({ state, pos }: CompletionContext): CompletionResult | null => {
      const line = state.doc.lineAt(pos)
      const query = COMMAND_RE.exec(line.text)?.[1]
      if (query === undefined || pos !== line.to) return null
      if (isOpaque(syntaxTree(state), line.from) || tableAt(state, pos))
        return null
      return {
        from: pos - query.length,
        options: bestFor(current(), query.trim().toLowerCase()),
      }
    },
  )
}
