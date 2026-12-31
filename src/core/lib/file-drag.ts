export type DropPoint = { left: number; bottom: number }

export function carriesFiles(event: DragEvent): boolean {
  return event.dataTransfer?.types.includes('Files') === true
}

export function trackOwnDrag() {
  let source: EventTarget | null = null

  function end() {
    source?.removeEventListener('dragend', end)
    source = null
  }

  function start(event: DragEvent) {
    end()
    source = event.target
    source?.addEventListener('dragend', end)
  }

  window.addEventListener('dragstart', start, true)
  window.addEventListener('dragend', end, true)

  return {
    active: () => source !== null,
    stop() {
      window.removeEventListener('dragstart', start, true)
      window.removeEventListener('dragend', end, true)
      end()
    },
  }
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
