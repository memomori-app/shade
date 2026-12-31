import { clsx } from 'clsx'
import { Drawer } from 'vaul'
import type { SheetProps } from '@memomori-app/shade/core/components/atoms/sheet'
import { useCloseOnBack } from '@memomori-app/shade/core/hooks/use-close-on-back'
import { SCRIM_CLASS } from '@memomori-app/shade/core/components/atoms/scrim'

const contentClass = {
  bottom: 'inset-x-0 bottom-0 max-h-[85dvh] rounded-t-2xl border-t',
  left: 'inset-y-0 left-0 w-72 max-w-[85vw] border-r pt-[env(safe-area-inset-top)] pb-[max(env(safe-area-inset-bottom),0.5rem)]',
  right:
    'inset-y-0 right-0 w-72 max-w-[85vw] border-l pt-[env(safe-area-inset-top)] pb-[max(env(safe-area-inset-bottom),0.5rem)]',
}

const bodyClass = {
  bottom: 'overflow-y-auto pb-[max(env(safe-area-inset-bottom),0.5rem)]',
  left: 'overflow-y-auto',
  right: 'overflow-y-auto',
}

export function SheetDrawer({
  side,
  open,
  onOpenChange,
  title,
  description,
  children,
}: SheetProps) {
  useCloseOnBack(open, () => onOpenChange(false))
  const showsTitle = side === 'bottom' && title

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
          {side === 'bottom' && (
            <div
              aria-hidden
              className="mx-auto mt-2 mb-1 h-1 w-10 shrink-0 rounded-full bg-surface-active"
            />
          )}
          <Drawer.Title
            className={
              showsTitle
                ? 'px-5 pt-3 pb-1 text-lg font-semibold text-foreground wrap-anywhere'
                : 'sr-only'
            }
          >
            {title ?? 'Actions'}
          </Drawer.Title>
          {showsTitle && description && (
            <p className="px-5 pb-2 text-sm text-muted">{description}</p>
          )}
          <div className={clsx('flex flex-col p-2', bodyClass[side])}>
            {children}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
