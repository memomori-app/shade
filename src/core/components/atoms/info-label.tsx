import type { ReactNode } from 'react'
import { Popover } from '@base-ui/react/popover'

const DELAY_MS = 150

export function InfoLabel({
  icon,
  label,
  children,
}: {
  icon?: ReactNode
  label: string
  children: ReactNode
}) {
  return (
    <Popover.Root>
      <Popover.Trigger
        openOnHover
        delay={DELAY_MS}
        className="relative inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md bg-overlay/75 px-2 py-1 text-xs text-on-overlay print:hidden [&_svg]:size-3.5 pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5"
      >
        {icon}
        {label}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          side="bottom"
          align="end"
          sideOffset={6}
          collisionPadding={8}
          className="z-overlay print:hidden"
        >
          <Popover.Popup
            initialFocus={false}
            className="max-w-[min(16rem,calc(100vw-1rem))] rounded-md border border-primary-hover bg-primary px-3 py-2 text-xs leading-relaxed text-on-primary shadow-raised outline-none"
          >
            <Popover.Description>{children}</Popover.Description>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
