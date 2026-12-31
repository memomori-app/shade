import type { ReactNode } from 'react'

export function StatusBar({
  start,
  end,
}: {
  start?: ReactNode
  end?: ReactNode
}) {
  return (
    <div
      data-status-bar
      className="relative shrink-0 bg-surface pb-[env(safe-area-inset-bottom)] text-xs text-muted tabular-nums"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-full h-4 bg-linear-to-t from-surface to-transparent"
      />
      <div className="flex h-(--status-bar) items-center justify-between gap-4 px-4 lg:pr-6">
        <span className="flex shrink-0 items-center gap-1.5 [&_svg]:size-3.5">
          {start}
        </span>
        <span className="truncate">{end}</span>
      </div>
    </div>
  )
}
