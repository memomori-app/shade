import type { ReactNode } from 'react'

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex items-center justify-center min-w-6 px-1.5 py-0.5 text-xs font-[inherit] border border-line rounded bg-surface-hover text-muted">
      {children}
    </kbd>
  )
}
