import { parseDelimited } from '@memomori-app/charon/delimited'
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

function readHtml(html: string): string[][] | null {
  if (!/<table[\s>]/i.test(html)) return null
  const { body } = new DOMParser().parseFromString(html, 'text/html')
  for (const style of body.querySelectorAll('style')) style.remove()
  const table = body.querySelector('table')
  if (!table || body.textContent.trim() !== table.textContent.trim())
    return null
  for (const br of table.querySelectorAll('br')) br.replaceWith('\n')
  return [...table.rows].map((row) =>
    [...row.cells].map((cell) => cell.textContent.trim()),
  )
}

export function pastedCells(data: DataTransfer): string[][] | null {
  const text = data.getData('text/plain')
  const cells = text.includes('\t')
    ? parseDelimited(text, '\t')
    : readHtml(data.getData('text/html'))
  return cells && cells.flat().length > 1 ? cells : null
}
