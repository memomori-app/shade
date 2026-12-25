import type { ReactNode } from 'react'

export function SidePanelSection({
  title,
  count,
  children,
}: {
  title: string
  count?: string
  children: ReactNode
}) {
  return (
    <div className="flex max-w-64 flex-col">
      <div className="px-3 pb-2 text-xs font-semibold uppercase tracking-widest text-muted">
        {title}
        {count && (
          <span className="ml-2 font-normal tabular-nums">{count}</span>
        )}
      </div>
      {children}
    </div>
  )
}
