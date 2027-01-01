import {
  autocompletion,
  insertCompletionText,
  type Completion,
  type CompletionContext,
  type CompletionResult,
} from '@codemirror/autocomplete'
import { syntaxTree } from '@codemirror/language'
import type { Extension } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { drawIcon } from '@memomori-app/shade/markdown/lib/codemirror/draw-icon'
import { insertTable } from '@memomori-app/shade/markdown/lib/codemirror/insert-markdown'
import { isOpaque } from '@memomori-app/shade/markdown/lib/codemirror/live-view/inline'
import { tableAt } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'
import { noteCompletion } from '@memomori-app/shade/markdown/lib/codemirror/note-completion'
import type {
  PickerTool,
  Tool,
  ToolMenu,
} from '@memomori-app/shade/markdown/lib/editor-tools'

const COMMAND_RE = /^[ \t]*[/／]([\p{L}\p{N} ]*)$/u
const QUERY_RE = /^[\p{L}\p{N} ]*$/u
const TABLE_SIZE = 3
const ICON_SIZE = 16
const ROW_CLASS = 'cm-slash-row'

type TableTool = PickerTool & { picker: 'table' }
type SlashTool = Tool | TableTool
type SlashCompletion = Completion & { Icon: Tool['Icon'] }

const runOf = (tool: SlashTool) =>
  'picker' in tool
    ? (view: EditorView) => insertTable(view, TABLE_SIZE, TABLE_SIZE)
    : tool.run

function toolsIn({ items }: ToolMenu): Tool[] {
  return items.flatMap((item) =>
    'items' in item
      ? item.items.map((tool) => ({
          ...tool,
          label: `${item.label}: ${tool.label}`,
        }))
      : [item],
  )
}

function completionsOf(menus: readonly SlashMenu[]): SlashCompletion[] {
  return menus.flatMap((menu, rank) => {
    const tools: readonly SlashTool[] =
      'tools' in menu ? menu.tools : toolsIn(menu)
    const section = { name: menu.label, rank }
    return tools.map(
      (tool, index): SlashCompletion => ({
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

export type SlashMenu =
  | ToolMenu
  | { label: string; tools: readonly SlashTool[] }

const rowTheme = EditorView.baseTheme({
  [`.cm-tooltip.cm-tooltip-autocomplete > ul > li:has(> .${ROW_CLASS})`]: {
    display: 'flex',
    alignItems: 'center',
    padding: '0.5rem 0.625rem !important',
  },
  [`.cm-tooltip-autocomplete li:has(> .${ROW_CLASS}) > :not(.${ROW_CLASS})`]: {
    display: 'none',
  },
  [`.${ROW_CLASS}`]: { display: 'flex', alignItems: 'center', gap: '0.625rem' },
  '.cm-tooltip.cm-tooltip-autocomplete completion-section': {
    display: 'block',
    padding: '0.5rem 0.625rem 0.25rem !important',
    border: 'none !important',
    color: 'var(--theme-muted)',
    fontSize: '0.75rem',
    opacity: '1',
  },
})

function drawRow(completion: Completion) {
  const { Icon, label } = completion as Partial<SlashCompletion>
  if (!Icon) return null
  const row = document.createElement('span')
  row.className = ROW_CLASS
  row.append(drawIcon(Icon, ICON_SIZE), label!)
  return row
}

export function slashMenu(menus: readonly SlashMenu[]): Extension {
  const options = completionsOf(menus)
  return [
    noteCompletion.of(
      ({ state, pos }: CompletionContext): CompletionResult | null => {
        const line = state.doc.lineAt(pos)
        const query = COMMAND_RE.exec(line.text)?.[1]
        if (query === undefined || pos !== line.to) return null
        if (isOpaque(syntaxTree(state), line.from) || tableAt(state, pos))
          return null
        return { from: pos - query.length, options, validFor: QUERY_RE }
      },
    ),
    autocompletion({ addToOptions: [{ render: drawRow, position: 10 }] }),
    rowTheme,
  ]
}
