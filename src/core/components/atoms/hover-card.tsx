import * as React from 'react'
import { PreviewCard } from '@base-ui/react/preview-card'
import { clsx } from 'clsx'
import { surfaceClass } from '@memomori-app/shade/core/components/atoms/surface'

export function HoverCard({
  open,
  anchor,
  onClose,
  children,
  ...props
}: {
  open: boolean
  anchor: React.ComponentProps<typeof PreviewCard.Positioner>['anchor']
  onClose: () => void
} & Omit<
  React.ComponentProps<typeof PreviewCard.Popup>,
  'className' | 'style'
>) {
  return (
    <PreviewCard.Root
      open={open}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <PreviewCard.Portal>
        <PreviewCard.Positioner
          anchor={anchor}
          side="bottom"
          align="start"
          sideOffset={6}
          collisionPadding={12}
          className="z-overlay data-[anchor-hidden]:invisible"
        >
          <PreviewCard.Popup
            className={clsx(
              surfaceClass(),
              'flex w-[min(30rem,calc(100vw-1.5rem))] flex-col overflow-hidden print:hidden',
              'origin-(--transform-origin) transition-[opacity,scale] duration-100 data-[starting-style]:opacity-0 data-[starting-style]:scale-98 data-[ending-style]:opacity-0',
            )}
            {...props}
          >
            {children}
          </PreviewCard.Popup>
        </PreviewCard.Positioner>
      </PreviewCard.Portal>
    </PreviewCard.Root>
  )
}
