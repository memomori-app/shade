import { clsx } from 'clsx'

export const SCRIM_CLASS = 'bg-overlay/25 backdrop-blur-[2px]'

export const DIALOG_BACKDROP_CLASS = clsx(
  'fixed inset-0 z-overlay',
  SCRIM_CLASS,
  'transition-opacity duration-200 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0',
)
