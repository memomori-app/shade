import { clsx } from 'clsx'

export const SCRIM_CLASS = 'bg-overlay/25 backdrop-blur-[2px]'

// Base UI sets starting/ending style hooks while a popup opens and closes; the fade keys off those.
export const DIALOG_BACKDROP_CLASS = clsx(
  'fixed inset-0 z-overlay',
  SCRIM_CLASS,
  'transition-opacity duration-200 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0',
)
