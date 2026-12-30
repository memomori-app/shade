import { parseDelimited } from '@memomori-app/charon/delimited'
import { readHtmlTable } from '@memomori-app/shade/core/utils/html-table'
import { writeCell } from '@memomori-app/shade/file/lib/csv/edits'

const escapeHtml = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')

const writeHtml = (cells: string[][]) =>
  `<table>${cells
    .map((row) => {
      const written = row.map((cell) => `<td>${escapeHtml(cell)}</td>`)
      return `<tr>${written.join('')}</tr>`
    })
    .join('')}</table>`

export function copyCells(data: DataTransfer, cells: string[][]) {
  const text = cells
    .map((row) => row.map((cell) => writeCell(cell, '\t')).join('\t'))
    .join('\n')
  const isOne = cells.length === 1 && cells[0]!.length === 1
  data.setData('text/plain', isOne ? cells[0]![0]! : text)
  if (!isOne) data.setData('text/html', writeHtml(cells))
}

export function pastedCells(data: DataTransfer): string[][] | null {
  const text = data.getData('text/plain')
  const cells = text.includes('\t')
    ? parseDelimited(text, '\t')
    : readHtmlTable(data.getData('text/html'), '\n')
  return cells && cells.flat().length > 1 ? cells : null
}
