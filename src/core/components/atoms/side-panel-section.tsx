import type { ReactNode } from 'react'
import { OVERLINE_CLASS } from '@memomori-app/shade/core/components/atoms/text'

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
      <div className={`px-3 pb-2 ${OVERLINE_CLASS}`}>
        {title}
        {count && (
          <span className="ml-2 font-normal tabular-nums">{count}</span>
        )}
      </div>
      {children}
    </div>
  )
}
