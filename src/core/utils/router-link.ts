type LinkClick = {
  metaKey: boolean
  ctrlKey: boolean
  shiftKey: boolean
  button: number
  preventDefault: () => void
}

export function isBrowserClick(event: LinkClick): boolean {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0
}

export function routerLinkClick(open?: () => void) {
  return (event: LinkClick) => {
    if (isBrowserClick(event)) return
    event.preventDefault()
    open?.()
  }
}
