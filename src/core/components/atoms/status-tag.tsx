import { clsx } from 'clsx'
import type { ReactNode } from 'react'

export type StatusTagTone = 'neutral' | 'danger'

const toneClasses: Record<StatusTagTone, string> = {
  neutral: 'text-muted',
  danger: 'text-danger',
}

export function StatusTag({
  tone = 'neutral',
  children,
}: {
  tone?: StatusTagTone
  children: ReactNode
}) {
  return (
    <span className={clsx('shrink-0 text-xs', toneClasses[tone])}>
      {children}
    </span>
  )
}
