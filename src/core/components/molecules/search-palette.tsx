import type { ReactNode } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { Kbd } from '@memomori-app/shade/core/components/atoms/kbd'
import { plural } from '@memomori-app/shade/core/utils/format'
import { DIALOG_BACKDROP_CLASS } from '@memomori-app/shade/core/components/atoms/scrim'
import { CloseOnBack } from '@memomori-app/shade/core/components/atoms/close-on-back'
import { stayOpenOnDoubleClick } from '@memomori-app/shade/core/lib/stay-open-on-double-click'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'

export function SearchPalette({
  label,
  open,
  onClose,
  children,
}: {
  label?: string
  open: boolean
  onClose: () => void
  children: ReactNode
}) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={stayOpenOnDoubleClick((next) => {
        if (!next) onClose()
      })}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className={DIALOG_BACKDROP_CLASS} />
        <Dialog.Viewport className="fixed inset-0 z-overlay flex items-start justify-center p-4 sm:pt-[12vh]">
          <Dialog.Popup
            aria-label={label}
            className="flex flex-col w-full max-h-[70vh] rounded-lg border border-line shadow-dialog bg-surface-raised text-foreground overflow-hidden transition-all duration-200 outline-none sm:max-w-2xl data-[starting-style]:opacity-0 data-[starting-style]:scale-[0.98] data-[ending-style]:opacity-0 data-[ending-style]:scale-[0.98]"
          >
            <CloseOnBack />
            {children}
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export type KeyHint = { keys: string[]; label: string }

const SEARCH_HINTS: readonly KeyHint[] = [
  { keys: ['↑', '↓'], label: 'navigate' },
  { keys: ['↵'], label: 'open' },
  { keys: ['esc'], label: 'close' },
]

export function SearchPaletteFooter({
  results = 0,
  hints = SEARCH_HINTS,
}: {
  results?: number
  hints?: readonly KeyHint[]
}) {
  return (
    <footer className="flex items-center justify-between gap-4 shrink-0 h-9 px-4 text-xs text-muted pointer-coarse:has-[>:last-child:empty]:h-2">
      <span className="hidden sm:flex items-center gap-3 pointer-coarse:hidden">
        {hints.map((hint) => (
          <Hint key={hint.label} {...hint} />
        ))}
      </span>
      <span aria-live="polite" className="ml-auto tabular-nums">
        {results > 0 && plural(results, 'result')}
      </span>
    </footer>
  )
}

function Hint({ keys, label }: KeyHint) {
  return (
    <Flex as="span" align="center" gap={1}>
      {keys.map((key) => (
        <Kbd key={key}>{key}</Kbd>
      ))}
      {label}
    </Flex>
  )
}
