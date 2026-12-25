const TOAST = '[data-toast]'

let origin: HTMLElement | null = null

export function rememberFocusBeforeToast(from: EventTarget | null) {
  if (from instanceof HTMLElement && !from.closest(TOAST)) origin = from
}

export function returnFocusFromToast(toast: HTMLElement) {
  if (toast.querySelector(':focus-visible') || toast.matches(':focus-visible'))
    origin?.focus()
}

export function cycleToastFocus(event: KeyboardEvent) {
  if (event.key !== 'F6' || event.defaultPrevented) return
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
  const toasts = [...document.querySelectorAll<HTMLElement>(TOAST)]
  if (toasts.length === 0) return
  event.preventDefault()
  const focused = document.activeElement
  const current = toasts.findIndex((toast) => toast.contains(focused))
  const next = toasts[current + 1]
  if (next) (next.querySelector('button') ?? next).focus()
  else if (origin?.isConnected) origin.focus()
  else if (focused instanceof HTMLElement) focused.blur()
}
