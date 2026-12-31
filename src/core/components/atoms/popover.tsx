import type { ReactNode } from 'react'
import { Popover as BasePopover } from '@base-ui/react/popover'
import { useCloseOnBack } from '@memomori-app/shade/core/hooks/use-close-on-back'
import { surfaceClass } from '@memomori-app/shade/core/components/atoms/surface'

export function Popover({
  position,
  side,
  label,
  onClose,
  children,
}: {
  position: { x: number; y: number }
  side?: 'top' | 'bottom'
  label: string
  onClose: () => void
  children: ReactNode
}) {
  useCloseOnBack(true, onClose)

  return (
    <BasePopover.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <BasePopover.Portal>
        <BasePopover.Positioner
          anchor={() => ({
            getBoundingClientRect: () => new DOMRect(position.x, position.y),
          })}
          side={side}
          align="start"
          collisionPadding={8}
          collisionAvoidance={{ side: 'shift', align: 'shift' }}
          className="z-overlay"
        >
          <BasePopover.Popup aria-label={label} className={surfaceClass()}>
            {children}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  )
}
