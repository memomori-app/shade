import * as React from 'react'
import { Tooltip } from '@base-ui/react/tooltip'
import { clsx } from 'clsx'

const DELAY_MS = 400

// One provider at the app root: Base UI groups tooltips through it, so moving
// between two shows the second at once.
function TooltipProvider(props: React.ComponentProps<typeof Tooltip.Provider>) {
  return <Tooltip.Provider delay={DELAY_MS} {...props} />
}

function TooltipRoot(props: React.ComponentProps<typeof Tooltip.Root>) {
  return <Tooltip.Root disableHoverablePopup {...props} />
}

// Repeated on the trigger so a tooltip outside the provider (a story, a test) opens at the same pace.
function TooltipTrigger(props: React.ComponentProps<typeof Tooltip.Trigger>) {
  return <Tooltip.Trigger delay={DELAY_MS} {...props} />
}

function TooltipContent({
  until,
  side,
  sideOffset = 4,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Tooltip.Popup>, 'className' | 'style'> & {
  until?: 'lg'
  side?: React.ComponentProps<typeof Tooltip.Positioner>['side']
  sideOffset?: number
}) {
  return (
    <Tooltip.Portal>
      <Tooltip.Positioner
        side={side}
        sideOffset={sideOffset}
        className="z-overlay"
      >
        <Tooltip.Popup
          className={clsx(
            'bg-primary text-on-primary rounded-md px-2 py-1 text-[0.75rem] leading-snug shadow-sm border border-primary-hover',
            until === 'lg' && 'lg:hidden',
          )}
          {...props}
        >
          {children}
        </Tooltip.Popup>
      </Tooltip.Positioner>
    </Tooltip.Portal>
  )
}

export {
  TooltipRoot as Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
}
