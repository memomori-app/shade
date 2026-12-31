const MAX_STEP = 24
const EASE = 4

export function scrollerOf(element: Element): HTMLElement | null {
  let parent = element.parentElement
  while (parent && !/auto|scroll/.test(getComputedStyle(parent).overflowY))
    parent = parent.parentElement
  return parent
}

const beyond = (at: number, from: number, to: number) => {
  const past = at < from ? at - from : at > to ? at - to : 0
  return Math.sign(past) * Math.min(MAX_STEP, Math.ceil(Math.abs(past) / EASE))
}

const between = (at: number, from: number, to: number) =>
  Math.min(to, Math.max(from, at))

export function scrollPastEdges(
  scroller: HTMLElement,
  table: HTMLTableElement,
  onScroll: (target: Element | null) => void,
): () => void {
  let pointer: { x: number; y: number } | null = null
  let frame = 0
  const step = () => {
    frame = 0
    if (!pointer) return
    const box = scroller.getBoundingClientRect()
    const left = box.left
    const right = Math.min(
      left + scroller.clientWidth,
      table.getBoundingClientRect().right,
    )
    const top = table.tHead?.getBoundingClientRect().bottom ?? box.top
    const bottom = box.top + scroller.clientHeight
    const x = beyond(pointer.x, left, right)
    const y = beyond(pointer.y, box.top, bottom)
    if (x === 0 && y === 0) return
    scroller.scrollBy(x, y)
    const isAtTop = scroller.scrollTop === 0 && pointer.y < top
    onScroll(
      document.elementFromPoint(
        between(pointer.x, left + 1, right - 2),
        isAtTop ? box.top + 2 : between(pointer.y, top + 1, bottom - 2),
      ),
    )
    frame = requestAnimationFrame(step)
  }
  const onMove = (event: MouseEvent) => {
    pointer = { x: event.clientX, y: event.clientY }
    frame ||= requestAnimationFrame(step)
  }
  window.addEventListener('mousemove', onMove)
  return () => {
    window.removeEventListener('mousemove', onMove)
    cancelAnimationFrame(frame)
  }
}
