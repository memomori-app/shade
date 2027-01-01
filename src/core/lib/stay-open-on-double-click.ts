import type { Dialog } from '@base-ui/react/dialog'

type OnOpenChange = NonNullable<Dialog.Root.Props['onOpenChange']>

export function stayOpenOnDoubleClick(
  onOpenChange?: OnOpenChange,
): OnOpenChange {
  return (open, details) => {
    const { event, reason } = details
    if (
      !open &&
      reason === 'outside-press' &&
      event instanceof MouseEvent &&
      event.detail > 1
    ) {
      details.cancel()
      return
    }
    onOpenChange?.(open, details)
  }
}
