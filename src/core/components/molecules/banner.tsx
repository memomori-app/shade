import type { ReactNode } from 'react'

export function Banner({
  icon,
  role = 'status',
  action,
  children,
}: {
  icon: ReactNode
  role?: 'alert' | 'status'
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <div
      role={role}
      className="flex items-center justify-between gap-3 border-b border-warning-line bg-warning-surface px-4 py-2 text-sm text-warning"
    >
      <span className="flex min-w-0 items-center gap-2">
        <span aria-hidden className="shrink-0 [&_svg]:size-4">
          {icon}
        </span>
        <span className="min-w-0 break-words">{children}</span>
      </span>
      {action}
    </div>
  )
}
