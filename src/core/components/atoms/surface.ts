import { clsx } from 'clsx'

export function surfaceClass({ pill = false }: { pill?: boolean } = {}) {
  return clsx(
    'border border-line bg-surface-raised text-foreground shadow-raised outline-none',
    pill ? 'rounded-full' : 'rounded-md',
  )
}
