import { useCallback, useRef, useState, type ReactNode } from 'react'
import type { MenuAction } from '@memomori-app/shade/native/lib/menu-action'
import {
  Sheet,
  SheetActions,
} from '@memomori-app/shade/native/components/atoms/sheet'

export function ActionSheet({
  open,
  title,
  actions,
  onClose,
}: {
  open: boolean
  title?: string
  actions: readonly MenuAction[]
  onClose: () => void
}) {
  const chosen = useRef<Pick<MenuAction, 'onPress'> | null>(null)
  const runChosen = useCallback(() => {
    const action = chosen.current
    chosen.current = null
    action?.onPress()
  }, [])

  return (
    <Sheet open={open} title={title} onClose={onClose} onClosed={runChosen}>
      <SheetActions
        actions={actions}
        onSelect={(action) => {
          chosen.current ??= action
          onClose()
        }}
      />
    </Sheet>
  )
}

export function ActionMenu({
  title,
  actions,
  trigger,
}: {
  title?: string
  actions: readonly MenuAction[]
  trigger: (open: () => void) => ReactNode
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      {trigger(() => setOpen(true))}
      <ActionSheet
        open={open}
        title={title}
        actions={actions}
        onClose={() => setOpen(false)}
      />
    </>
  )
}
