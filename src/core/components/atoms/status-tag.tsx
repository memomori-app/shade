import { clsx } from 'clsx'
import type { ReactNode } from 'react'

export type StatusTagTone = 'neutral' | 'success' | 'danger'

const toneClasses: Record<StatusTagTone, string> = {
  neutral: 'border-line-hover text-muted',
  success: 'border-success/25 bg-success/10 text-success',
  danger: 'border-danger-line bg-danger-surface text-danger',
}

export function StatusTag({
  tone = 'neutral',
  children,
}: {
  tone?: StatusTagTone
  children: ReactNode
}) {
  return (
    <span
      className={clsx(
        'shrink-0 rounded border px-1.5 py-px text-xs font-medium uppercase tracking-wide',
        toneClasses[tone],
      )}
    >
      {children}
    </span>
  )
}
