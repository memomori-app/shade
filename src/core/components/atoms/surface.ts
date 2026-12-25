import { clsx } from 'clsx'

export function surfaceClass({ pill = false }: { pill?: boolean } = {}) {
  return clsx(
    'border border-line bg-surface text-foreground shadow-sm outline-none',
    pill ? 'rounded-full' : 'rounded-md',
  )
}
