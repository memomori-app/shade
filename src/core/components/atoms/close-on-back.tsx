import { useCloseOnBack } from '@memomori-app/shade/core/hooks/use-close-on-back'

export function pressEscape() {
  document.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    }),
  )
}

export function CloseOnBack() {
  useCloseOnBack(true, pressEscape)
  return null
}
