export function readHtmlTable(
  html: string,
  lineBreak: string,
): string[][] | null {
  if (!/<table[\s>]/i.test(html)) return null
  const { body } = new DOMParser().parseFromString(html, 'text/html')
  for (const style of body.querySelectorAll('style')) style.remove()
  const table = body.querySelector('table')
  if (!table || body.textContent.trim() !== table.textContent.trim())
    return null
  for (const br of table.querySelectorAll('br')) br.replaceWith(lineBreak)
  return [...table.rows].map((row) =>
    [...row.cells].map((cell) => cell.textContent.trim()),
  )
}
