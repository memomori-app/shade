import { clsx } from 'clsx'
import { Drawer } from 'vaul'
import type { SheetProps } from '@memomori-app/shade/core/components/atoms/sheet'
import { useCloseOnBack } from '@memomori-app/shade/core/hooks/use-close-on-back'
import { SCRIM_CLASS } from '@memomori-app/shade/core/components/atoms/scrim'

const contentClass = {
  left: 'inset-y-0 left-0 w-72 max-w-[85vw] border-r pt-[env(safe-area-inset-top)] pb-[max(env(safe-area-inset-bottom),0.5rem)]',
  right:
    'inset-y-0 right-0 w-72 max-w-[85vw] border-l pt-[env(safe-area-inset-top)] pb-[max(env(safe-area-inset-bottom),0.5rem)]',
}

export function SheetDrawer({
  side,
  open,
  onOpenChange,
  title,
  children,
}: SheetProps) {
  useCloseOnBack(open, () => onOpenChange(false))

  return (
    <Drawer.Root direction={side} open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className={`fixed inset-0 z-overlay ${SCRIM_CLASS}`} />
        <Drawer.Content
          aria-describedby={undefined}
          className={clsx(
            'fixed z-overlay flex flex-col border-line bg-surface-raised outline-none',
            contentClass[side],
          )}
        >
          <Drawer.Title className="sr-only">{title ?? 'Actions'}</Drawer.Title>
          <div className="flex flex-col overflow-y-auto p-2">{children}</div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
