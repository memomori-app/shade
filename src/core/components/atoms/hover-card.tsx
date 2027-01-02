import * as React from 'react'
import { PreviewCard } from '@base-ui/react/preview-card'
import { clsx } from 'clsx'
import { useContainedSelection } from '@memomori-app/shade/core/hooks/use-contained-selection'
import { useHeldWhileClosed } from '@memomori-app/shade/core/hooks/use-held-while-closed'
import { surfaceClass } from '@memomori-app/shade/core/components/atoms/surface'

const ROOM_BELOW = 560

type Anchor = React.ComponentProps<typeof PreviewCard.Positioner>['anchor']

function roomierSide(anchor: Anchor): 'top' | 'bottom' {
  if (!anchor || !('getBoundingClientRect' in anchor)) return 'bottom'
  const { top, bottom } = anchor.getBoundingClientRect()
  const below = window.innerHeight - bottom
  return below >= ROOM_BELOW || below >= top ? 'bottom' : 'top'
}

export function HoverCard({
  open,
  anchor: openAnchor,
  onClose,
  onPointerLeave,
  children: openChildren,
  ...props
}: {
  open: boolean
  anchor: Anchor
  onClose: () => void
} & Omit<
  React.ComponentProps<typeof PreviewCard.Popup>,
  'className' | 'style' | 'onPointerDown'
>) {
  const anchor = useHeldWhileClosed(open, openAnchor)
  const children = useHeldWhileClosed(open, openChildren)
  const selection = useContainedSelection(onClose)
  const side = React.useMemo(() => roomierSide(anchor), [anchor, open])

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
          side={side}
          align="start"
          sideOffset={6}
          collisionPadding={12}
          collisionAvoidance={{ side: 'none', fallbackAxisSide: 'none' }}
          className="pointer-events-none z-overlay data-[anchor-hidden]:invisible data-[side=top]:flex data-[side=top]:h-dvh data-[side=top]:items-end"
        >
          <PreviewCard.Popup
            className={clsx(
              surfaceClass(),
              'data-open:pointer-events-auto flex max-h-(--available-height) w-[min(36rem,calc(100vw-1.5rem))] flex-col overflow-hidden print:hidden',
              'origin-(--transform-origin) transition-[opacity,scale] duration-150 data-[starting-style]:opacity-0 data-[starting-style]:scale-98 data-[ending-style]:opacity-0',
            )}
            onPointerDown={selection.onPointerDown}
            onPointerLeave={(event) => {
              if (!selection.isSelecting(event.currentTarget))
                onPointerLeave?.(event)
            }}
            {...props}
          >
            {children}
          </PreviewCard.Popup>
        </PreviewCard.Positioner>
      </PreviewCard.Portal>
    </PreviewCard.Root>
  )
}
