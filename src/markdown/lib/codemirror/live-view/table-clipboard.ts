import { Prec, type EditorState, type Extension } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { fillCells } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-edits'
import {
  blockCells,
  cellBlock,
  escapePipes,
  readRow,
  selectedBlock,
  shownCells,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'

const DELIMITER_RE = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/

const rowOf = (cells: string[]) => `| ${cells.join(' | ')} |`

function copyCells(text: string, state: EditorState): string {
  const block = cellBlock(state)
  if (!block || state.selection.ranges.length > 1) return text
  const { table, top, bottom, left, right } = block
  if (blockCells(block).length === table.rows.length * table.columns)
    return state.sliceDoc(table.from, table.to)
  const rows = table.rows.slice(top, bottom + 1).map((row) =>
    Array.from({ length: right - left + 1 }, (_, index) => {
      const cell = shownCells(table, row)[left + index]
      return cell ? state.sliceDoc(cell.textFrom, cell.textTo) : ''
    }),
  )
  const [header, ...body] = rows.map(rowOf)
  const delimiter = rowOf(rows[0]!.map(() => '---'))
  return [header, delimiter, ...body].join('\n')
}

function readHtml(html: string): string[][] | null {
  if (!/<table[\s>]/i.test(html)) return null
  const { body } = new DOMParser().parseFromString(html, 'text/html')
  for (const style of body.querySelectorAll('style')) style.remove()
  const table = body.querySelector('table')
  if (!table || body.textContent.trim() !== table.textContent.trim())
    return null
  for (const br of table.querySelectorAll('br')) br.replaceWith('<br>')
  return [...table.rows].map((row) =>
    [...row.cells].map((cell) =>
      escapePipes(cell.textContent.replace(/\s+/g, ' ').trim()),
    ),
  )
}

function readText(text: string): string[][] | null {
  const lines = text.replace(/\r\n?/g, '\n').replace(/^\n+|\n+$/g, '')
  const rows = lines.split('\n')
  if (rows.length > 1 && rows.every((row) => /^\s*\|/.test(row)))
    return rows
      .filter((row, index) => index !== 1 || !DELIMITER_RE.test(row))
      .map((row) =>
        readRow(row).map(({ textFrom, textTo }) => row.slice(textFrom, textTo)),
      )
  const cells = rows.map((row) => row.split('\t'))
  const width = cells[0]!.length
  if (width < 2 || cells.some((row) => row.length !== width)) return null
  return cells.map((row) => row.map((cell) => escapePipes(cell.trim())))
}

function pasteCells(event: ClipboardEvent, view: EditorView): boolean {
  const { state } = view
  const { main, ranges } = state.selection
  const block = selectedBlock(state)
  const data = event.clipboardData
  if (!data || !block || state.readOnly || ranges.length > 1) return false
  const { table, top: row, left: column } = block
  if (main.from < table.from || main.to > table.to) return false
  const text = data.getData('text/plain')
  const cells = readText(text) ?? readHtml(data.getData('text/html'))
  if (!cells || cells.flat().length < 2) return false
  event.preventDefault()
  fillCells(view, { table, row, column }, cells)
  return true
}

export const tableClipboard: Extension = [
  EditorView.clipboardOutputFilter.of(copyCells),
  Prec.high(EditorView.domEventHandlers({ paste: pasteCells })),
]
