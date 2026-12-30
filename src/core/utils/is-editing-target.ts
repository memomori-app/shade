export const EDITING_SELECTOR =
  '.cm-editor, input, textarea, select, [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"]'

export function blocksPageShortcut(event: KeyboardEvent): boolean {
  return event.defaultPrevented || belongsToFocus(event)
}

export function belongsToFocus(event: KeyboardEvent): boolean {
  return isEditingTarget(event) || overlayIsOpen()
}

export function overlayIsOpen(): boolean {
  return document.querySelector('[role="dialog"], [role="menu"]') !== null
}

export function isEditingTarget(event: {
  target: EventTarget | null
}): boolean {
  const target = event.target
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || target.closest(EDITING_SELECTOR) !== null
}
