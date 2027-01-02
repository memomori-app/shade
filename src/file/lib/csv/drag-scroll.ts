const MAX_STEP = 24
const EASE = 4
const STEP_MS = 1000 / 60
const MAX_STEPS = 15

const speedBeyond = (at: number, from: number, to: number) => {
  const past = at < from ? at - from : at > to ? at - to : 0
  return Math.sign(past) * Math.min(MAX_STEP, Math.abs(past) / EASE)
}

const wholePixels = (distance: number) =>
  Math.sign(distance) * Math.ceil(Math.abs(distance))

const between = (at: number, from: number, to: number) =>
  Math.min(to, Math.max(from, at))

export function scrollPastEdges(
  scroller: HTMLElement,
  table: HTMLTableElement,
  onScroll: (target: Element | null) => void,
): () => void {
  let pointer: { x: number; y: number } | null = null
  let frame = 0
  let last: number | null = null
  const step = (now: number) => {
    const passed = last === null ? 1 : (now - last) / STEP_MS
    const steps = Math.min(MAX_STEPS, Math.max(0, passed))
    frame = 0
    last = null
    if (!pointer) return
    const box = scroller.getBoundingClientRect()
    const left = box.left
    const right = Math.min(
      left + scroller.clientWidth,
      table.getBoundingClientRect().right,
    )
    const top = table.tHead?.getBoundingClientRect().bottom ?? box.top
    const bottom = box.top + scroller.clientHeight
    const x = speedBeyond(pointer.x, left, right)
    const y = speedBeyond(pointer.y, box.top, bottom)
    if (x === 0 && y === 0) return
    scroller.scrollBy(wholePixels(x * steps), wholePixels(y * steps))
    const isAtTop = scroller.scrollTop === 0 && pointer.y < top
    onScroll(
      document.elementFromPoint(
        between(pointer.x, left + 1, right - 2),
        isAtTop ? box.top + 2 : between(pointer.y, top + 1, bottom - 2),
      ),
    )
    last = now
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
