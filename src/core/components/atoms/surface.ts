import { clsx } from 'clsx'

export const popupMotionClass =
  'origin-[var(--transform-origin)] transition-[opacity,scale] duration-150 data-[starting-style]:scale-[0.98] data-[starting-style]:opacity-0 data-[ending-style]:scale-[0.98] data-[ending-style]:opacity-0'

export const fieldTriggerClass =
  'inline-flex h-9 items-center justify-between gap-2 rounded border border-line bg-surface-raised pl-3 pr-2 text-foreground hover:border-line-hover data-[popup-open]:border-line-hover'

export function surfaceClass({ pill = false }: { pill?: boolean } = {}) {
  return clsx(
    'border border-line bg-surface-raised text-foreground shadow-raised outline-none',
    pill ? 'rounded-full' : 'rounded-md',
  )
}
