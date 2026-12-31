import { useEffect, useState } from 'react'
import { shallow } from '@tanstack/store'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import {
  dropPointOf,
  elementOf,
  type DropPoint,
} from '@memomori-app/shade/core/lib/file-drag'

const HOLD_DIRECTORY_MS = 900
const HOLD_MENU_MS = 400
const STILL_PX = 4

export const DROP_TARGET =
  '[data-drop-directory], [data-drop-notice], [data-drop-blocked]'

export type DropTarget = DropPoint & { directory: string }

export function dropAttributes(directory: string | undefined) {
  if (directory === undefined) return undefined
  return { 'data-drop-directory': directory, 'data-drop-open': '' }
}

export type DropHandlers = {
  effect: 'copy' | 'move'
  carries: (event: DragEvent) => boolean
  accepts?: (directory: string) => boolean
  onDrop: (event: DragEvent, directory: string) => void
  onOpenDirectory?: (directory: string) => void
}

type Hit = { element: HTMLElement; directory: string }

function hitOf(target: EventTarget | null): Hit | null {
  const element = elementOf(target)?.closest<HTMLElement>(DROP_TARGET)
  const directory = element?.dataset.dropDirectory
  return !element || directory === undefined ? null : { element, directory }
}

function targetOf({ element, directory }: Hit): DropTarget {
  const pane =
    element.closest('[data-drop-pane]') ??
    document.querySelector('[data-drop-pane]') ??
    element
  return { directory, ...dropPointOf(pane) }
}

export function useDropTarget(
  handlers: DropHandlers | undefined,
): DropTarget | null {
  const [target, setTarget] = useState<DropTarget | null>(null)
  const latest = useLatest(handlers)
  const enabled = handlers !== undefined

  useEffect(() => {
    if (!enabled) return
    let entered: EventTarget | null = null
    let marked: HTMLElement | null = null
    let held: { key: string; timer: number } | null = null
    let openedMenu: HTMLElement | null = null
    let closing: number | undefined
    let openedAt: { x: number; y: number } | null = null

    function mark(element: HTMLElement | null) {
      if (marked === element) return
      marked?.removeAttribute('data-drop-active')
      element?.setAttribute('data-drop-active', '')
      marked = element
    }

    function hold(key: string | null, delay = 0, run = () => {}) {
      if (held?.key === key) return
      if (held) clearTimeout(held.timer)
      held = key === null ? null : { key, timer: window.setTimeout(run, delay) }
    }

    function closeMenu() {
      keepMenu()
      if (openedMenu?.getAttribute('aria-expanded') === 'true')
        openedMenu.click()
      openedMenu = null
    }

    function keepMenu() {
      clearTimeout(closing)
      closing = undefined
    }

    function show(hit: Hit | null) {
      mark(hit?.element ?? null)
      const next = hit && targetOf(hit)
      setTarget((current) => (shallow(current, next) ? current : next))
    }

    function stop() {
      entered = null
      openedAt = null
      hold(null)
      closeMenu()
      show(null)
    }

    function holdMenu(menu: HTMLElement) {
      hold('menu', HOLD_MENU_MS, () => {
        if (menu.getAttribute('aria-expanded') !== 'true') menu.click()
        openedMenu = menu
      })
    }

    function holdDirectory(directory: string, event: DragEvent) {
      const { clientX: x, clientY: y } = event
      const still =
        openedAt !== null &&
        Math.hypot(x - openedAt.x, y - openedAt.y) < STILL_PX
      if (still) return hold(null)
      openedAt = null
      hold(`directory:${directory}`, HOLD_DIRECTORY_MS, () => {
        openedAt = { x, y }
        held = null
        latest.current?.onOpenDirectory?.(directory)
      })
    }

    function follow(event: DragEvent) {
      const hit = hitOf(event.target)
      const directory = hit?.directory
      const over = elementOf(event.target)
      const menu = over?.closest<HTMLElement>('[data-drop-menu]')
      const opens =
        directory !== undefined && hit?.element.dataset.dropOpen !== undefined
      if (menu) holdMenu(menu)
      else if (opens && latest.current?.onOpenDirectory)
        holdDirectory(directory, event)
      else hold(null)
      if (menu || over?.closest('[role="menu"]')) keepMenu()
      else if (openedMenu)
        closing ??= window.setTimeout(closeMenu, HOLD_MENU_MS)

      const refused =
        directory !== undefined &&
        latest.current?.accepts?.(directory) === false
      show(refused ? null : hit)
      if (!hit || refused) return
      event.preventDefault()
      if (event.dataTransfer)
        event.dataTransfer.dropEffect = latest.current!.effect
    }

    function over(event: DragEvent) {
      if (!latest.current?.carries(event)) return
      entered = event.target
      follow(event)
    }

    function leave(event: DragEvent) {
      if (event.target === entered) stop()
    }

    function drop(event: DragEvent) {
      const current = latest.current
      const accepted = current?.carries(event)
      const directory = hitOf(event.target)?.directory
      stop()
      if (!current || !accepted || directory === undefined) return
      if (current.accepts?.(directory) === false) return
      event.preventDefault()
      current.onDrop(event, directory)
    }

    window.addEventListener('dragenter', over, true)
    window.addEventListener('dragover', over, true)
    window.addEventListener('dragleave', leave, true)
    window.addEventListener('drop', drop, true)
    window.addEventListener('dragend', stop, true)
    return () => {
      window.removeEventListener('dragenter', over, true)
      window.removeEventListener('dragover', over, true)
      window.removeEventListener('dragleave', leave, true)
      window.removeEventListener('drop', drop, true)
      window.removeEventListener('dragend', stop, true)
      stop()
    }
  }, [enabled, latest])

  return target
}
