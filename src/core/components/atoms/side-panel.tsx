import type { ReactNode } from 'react'
import { clsx } from 'clsx'

const gaps = { 6: 'gap-6', 8: 'gap-8' }

export type SidePanelSide = 'left' | 'right'

export function SidePanel({
  children,
  gap,
  containScroll = false,
}: {
  children?: ReactNode
  gap?: keyof typeof gaps
  containScroll?: boolean
}) {
  return (
    <div
      className={clsx(
        'flex-1 flex flex-col pt-8 px-3 pb-4 text-foreground overflow-y-auto',
        gap && gaps[gap],
        containScroll && 'overscroll-contain',
      )}
    >
      {children}
    </div>
  )
}
