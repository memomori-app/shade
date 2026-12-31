export type DropPoint = { left: number; bottom: number }

export function carriesFiles(event: DragEvent): boolean {
  return event.dataTransfer?.types.includes('Files') === true
}

export function trackOwnDrag() {
  let started: DragEvent | null = null
  let source: EventTarget | null = null

  function end() {
    source?.removeEventListener('dragend', end)
    source = null
    started = null
  }

  function start(event: DragEvent) {
    end()
    started = event
    source = event.target
    source?.addEventListener('dragend', end)
  }

  window.addEventListener('dragstart', start, true)
  window.addEventListener('dragend', end, true)

  return {
    active: () => started !== null && !started.defaultPrevented,
    stop() {
      window.removeEventListener('dragstart', start, true)
      window.removeEventListener('dragend', end, true)
      end()
    },
  }
}

const TAKES_FILES = 'input[type="file"], [contenteditable="true"]'

function refuse(event: DragEvent) {
  if (event.defaultPrevented || !carriesFiles(event)) return
  const element = elementOf(event.target)
  const taken = element?.closest(TAKES_FILES)
  const blocked = element?.closest('[data-drop-blocked]')
  if (taken instanceof HTMLInputElement) return
  if (taken && !blocked && event.type === 'dragover') return
  event.preventDefault()
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'none'
}

export function refuseMissedFiles() {
  window.addEventListener('dragover', refuse)
  window.addEventListener('drop', refuse)
  return () => {
    window.removeEventListener('dragover', refuse)
    window.removeEventListener('drop', refuse)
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
