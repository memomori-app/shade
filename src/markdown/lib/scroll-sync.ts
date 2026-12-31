import { EditorView } from '@codemirror/view'
import { revealInLayouts } from '@memomori-app/charon/layout-controls'

const anchorSelector =
  '[data-source-line-start]:not(.footnotes [data-source-line-start])'

const LAYOUT = '[data-container]:not(blockquote)'

export function previewAnchors(container: HTMLElement) {
  return container.querySelectorAll<HTMLElement>(anchorSelector)
}

export function findAnchorForLine(container: HTMLElement, line: number) {
  let best: HTMLElement | null = null
  let bestLine = -1
  let bestIsRange = false
  for (const el of previewAnchors(container)) {
    const raw = el.dataset.sourceLineStart
    if (raw == null) continue
    const start = parseInt(raw, 10)
    const end = el.dataset.sourceLineEnd
      ? parseInt(el.dataset.sourceLineEnd, 10)
      : start
    const inRange = start <= line && line <= end
    if (inRange && (!bestIsRange || start > bestLine)) {
      best = el
      bestLine = start
      bestIsRange = true
    } else if (!bestIsRange && start <= line && start > bestLine) {
      best = el
      bestLine = start
    }
  }
  if (!best) return null

  let target = best
  for (
    let el = best.parentElement;
    el && el !== container;
    el = el.parentElement
  ) {
    if (el.matches(LAYOUT)) break
    if (el.hasAttribute('data-source-line-start')) target = el
  }
  return target
}

export function scrolls(event: Event, container: HTMLElement): boolean {
  return (
    event.target === container ||
    (event.target === document && container === document.scrollingElement)
  )
}

function contentTop(container: HTMLElement): number {
  const { top } = container.getBoundingClientRect()
  return container === document.scrollingElement
    ? top
    : top - container.scrollTop
}

const FLASH_CLASS = 'sync-highlight'

let flash: {
  target: HTMLElement
  timer: ReturnType<typeof setTimeout>
} | null = null

export function flashPreviewNode(container: HTMLElement, target: HTMLElement) {
  if (flash) {
    clearTimeout(flash.timer)
    flash.target.classList.remove(FLASH_CLASS)
  }
  container.querySelector(`.${FLASH_CLASS}`)?.classList.remove(FLASH_CLASS)
  target.classList.add(FLASH_CLASS)
  const timer = setTimeout(() => {
    target.classList.remove(FLASH_CLASS)
    flash = null
  }, 800)
  flash = { target, timer }
}

export function scrollPreviewToLine(
  container: HTMLElement,
  line: number,
  highlight: boolean,
) {
  const target = findAnchorForLine(container, line)
  if (!target) return
  revealInLayouts(target)

  const targetRect = target.getBoundingClientRect()
  const targetTop = targetRect.top - contentTop(container)
  const offset = container.clientHeight / 2 - targetRect.height / 2
  container.scrollTo({
    top: targetTop - offset,
    behavior: 'smooth',
  })
  if (highlight) flashPreviewNode(container, target)
}

export type Anchor = { editorTop: number; previewTop: number }

export function buildAnchors(
  container: HTMLElement,
  view: EditorView,
): Anchor[] {
  const elements = container.querySelectorAll<HTMLElement>(anchorSelector)
  const totalLines = view.state.doc.lines
  const anchors: Anchor[] = [{ editorTop: 0, previewTop: 0 }]

  const top = contentTop(container)
  for (const el of elements) {
    const raw = el.dataset.sourceLineStart
    if (raw == null) continue
    const line = parseInt(raw, 10)
    if (line + 1 > totalLines || !el.checkVisibility()) continue
    const editorTop = view.lineBlockAt(view.state.doc.line(line + 1).from).top
    const previewTop = el.getBoundingClientRect().top - top
    anchors.push({ editorTop, previewTop })
  }

  anchors.push({
    editorTop: view.scrollDOM.scrollHeight - view.scrollDOM.clientHeight,
    previewTop: container.scrollHeight - container.clientHeight,
  })
  anchors.sort((a, b) => a.editorTop - b.editorTop)
  let furthest = 0
  for (const anchor of anchors) {
    furthest = Math.max(furthest, anchor.previewTop)
    anchor.previewTop = furthest
  }
  return anchors
}

export function interpolateScroll(
  anchors: Anchor[],
  scrollTop: number,
  from: keyof Anchor,
): number {
  const to: keyof Anchor = from === 'editorTop' ? 'previewTop' : 'editorTop'
  let prev = anchors[0]
  let next = anchors[anchors.length - 1]
  for (let i = 0; i < anchors.length - 1; i++) {
    if (anchors[i + 1][from] >= scrollTop) {
      prev = anchors[i]
      next = anchors[i + 1]
      break
    }
  }

  if (prev[from] === next[from]) return prev[to]
  const t = (scrollTop - prev[from]) / (next[from] - prev[from])
  return prev[to] + t * (next[to] - prev[to])
}
