import { fireEvent } from '@testing-library/react'

export function clickWithoutNavigation(
  target: Element,
  init: MouseEventInit = {},
) {
  const event = new MouseEvent('click', {
    bubbles: true,
    cancelable: true,
    ...init,
  })
  let defaultPrevented: boolean | undefined
  const preventNavigation = (event: MouseEvent) => {
    defaultPrevented = event.defaultPrevented
    event.preventDefault()
  }
  const document = target.ownerDocument
  document.addEventListener('click', preventNavigation)
  try {
    fireEvent(target, event)
    return { defaultPrevented: defaultPrevented ?? event.defaultPrevented }
  } finally {
    document.removeEventListener('click', preventNavigation)
  }
}
