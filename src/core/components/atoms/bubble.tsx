import { useState, type ReactNode, type RefObject } from 'react'
import { Popover } from '@base-ui/react/popover'
import { useCountdown } from '@memomori-app/shade/core/hooks/use-countdown'

function CloseAfter({
  duration,
  paused,
  onClose,
}: {
  duration: number
  paused: boolean
  onClose: () => void
}) {
  useCountdown(duration, paused, onClose)
  return null
}

function Tail() {
  return (
    <Popover.Arrow className="data-[side=bottom]:bottom-full data-[side=top]:top-full data-[side=top]:rotate-180">
      <svg width="22" height="11" viewBox="0 0 22 11" className="block">
        <path
          d="M0 11.5C5 11.5 7 8 9.2 2.2c.7-1.9 2.9-1.9 3.6 0C15 8 17 11.5 22 11.5Z"
          className="fill-primary"
        />
      </svg>
    </Popover.Arrow>
  )
}

export function Bubble({
  open,
  anchor,
  side = 'bottom',
  duration = Infinity,
  action,
  onClose,
  children,
}: {
  open: boolean
  anchor: RefObject<Element | null>
  side?: 'top' | 'bottom'
  duration?: number
  action?: { label: string; onClick: () => void }
  onClose: () => void
  children: ReactNode
}) {
  const [hovered, setHovered] = useState(false)
  if (!open && hovered) setHovered(false)

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <Popover.Portal>
        <Popover.Positioner
          anchor={anchor}
          side={side}
          sideOffset={12}
          arrowPadding={12}
          collisionPadding={4}
          collisionAvoidance={{ fallbackAxisSide: 'none' }}
          className="z-overlay print:hidden"
        >
          <Popover.Popup
            role="status"
            initialFocus={false}
            onPointerEnter={(event) => {
              if (event.pointerType !== 'touch') setHovered(true)
            }}
            onPointerLeave={() => setHovered(false)}
            className="flex max-w-[min(20rem,calc(100vw-1rem))] items-center gap-3 rounded-xl bg-primary px-4 py-2.5 text-sm text-on-primary shadow-floating outline-none origin-(--transform-origin) transition-[opacity,scale] duration-250 ease-[cubic-bezier(0.34,1.56,0.64,1)] data-[starting-style]:scale-50 data-[starting-style]:opacity-0 data-[ending-style]:scale-90 data-[ending-style]:opacity-0 data-[ending-style]:duration-100 data-[ending-style]:ease-out motion-reduce:transition-none"
          >
            {open && (
              <CloseAfter
                duration={duration}
                paused={hovered}
                onClose={onClose}
              />
            )}
            <Tail />
            <div className="min-w-0 wrap-anywhere">{children}</div>
            {action && (
              <button
                type="button"
                onClick={action.onClick}
                className="relative -mr-1.5 shrink-0 cursor-pointer rounded px-1.5 py-0.5 font-medium underline underline-offset-4 hover:bg-primary-hover pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-2.5"
              >
                {action.label}
              </button>
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
