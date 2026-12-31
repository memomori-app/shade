import { clsx } from 'clsx'
import { Drawer } from 'vaul'
import type { SheetProps } from '@memomori-app/shade/core/components/atoms/sheet'
import { useCloseOnBack } from '@memomori-app/shade/core/hooks/use-close-on-back'
import { SCRIM_CLASS } from '@memomori-app/shade/core/components/atoms/scrim'

const sideClass = { left: 'left-0 border-r', right: 'right-0 border-l' }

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
            'fixed inset-y-0 z-overlay flex w-72 max-w-[85vw] flex-col border-line bg-surface-raised pt-[env(safe-area-inset-top)] pb-[max(env(safe-area-inset-bottom),0.5rem)] outline-none',
            sideClass[side],
          )}
        >
          <Drawer.Title className="sr-only">{title ?? 'Actions'}</Drawer.Title>
          <div className="flex flex-col overflow-y-auto p-2">{children}</div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
