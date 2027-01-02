import type { ReactNode } from 'react'

export function Notebook({
  toolbar,
  side,
  children,
}: {
  toolbar?: ReactNode
  side?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="@container flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 flex-col @4xl:flex-row">
        <div className="@container min-h-0 min-w-0 flex-1 overflow-auto bg-surface [--notebook-x:max(1rem,calc((100%-56rem)/2))]">
          {toolbar}
          <div className="px-(--notebook-x) pt-2 pb-[calc(var(--fab-clearance,0px)+2rem)]">
            {children}
          </div>
        </div>
        {side && (
          <div className="flex min-h-0 flex-1 flex-col border-line @max-4xl:border-t @4xl:max-w-[42%] @4xl:border-l">
            {side}
          </div>
        )}
      </div>
    </div>
  )
}
