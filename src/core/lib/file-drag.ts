export const NOTICE_TARGET = '[data-drop-notice], [data-drop-blocked]'

export type DropPoint = { left: number; bottom: number }

export function carriesFiles(event: DragEvent): boolean {
  return event.dataTransfer?.types.includes('Files') === true
}

export function elementOf(target: EventTarget | null): Element | null {
  if (target instanceof Element) return target
  return target instanceof Node ? target.parentElement : null
}

export function dropPointOf(pane: Element): DropPoint {
  const box = pane.getBoundingClientRect()
  return {
    left: box.left + box.width / 2,
    bottom: Math.max(0, window.innerHeight - box.bottom),
  }
}
