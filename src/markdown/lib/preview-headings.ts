import { EMBED_CONTAINER } from '@memomori-app/charon/syntax'

const headingSelector = ':is(h1, h2, h3, h4, h5, h6)[data-source-line-start]'

function headingsByLine(preview: HTMLElement) {
  const byLine = new Map<number, HTMLElement>()
  for (const el of preview.querySelectorAll<HTMLElement>(headingSelector)) {
    if (el.closest(`.${EMBED_CONTAINER}`)) continue
    const line = Number(el.dataset.sourceLineStart)
    if (!byLine.has(line)) byLine.set(line, el)
  }
  return byLine
}

export function findHeadingInPreview(preview: HTMLElement, line: number) {
  return headingsByLine(preview).get(line) ?? null
}

export function previewHeadings(
  preview: HTMLElement,
  entries: readonly { line: number }[],
) {
  const byLine = headingsByLine(preview)
  return entries.map((entry) => byLine.get(entry.line) ?? null)
}
