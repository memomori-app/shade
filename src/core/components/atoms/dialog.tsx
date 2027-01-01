import * as React from 'react'
import { clsx } from 'clsx'
import { XIcon } from 'lucide-react'
import { Dialog } from '@base-ui/react/dialog'
import { CloseOnBack } from '@memomori-app/shade/core/components/atoms/close-on-back'
import { DIALOG_BACKDROP_CLASS } from '@memomori-app/shade/core/components/atoms/scrim'
import { stayOpenOnDoubleClick } from '@memomori-app/shade/core/lib/stay-open-on-double-click'
import { useKeyboardViewportHeight } from '@memomori-app/shade/core/hooks/use-keyboard-viewport-height'

type Unstyled<T extends React.ElementType> = Omit<
  React.ComponentProps<T>,
  'className' | 'style'
>

type DialogRootProps = React.ComponentProps<typeof Dialog.Root>

function DialogRoot({ onOpenChange, ...props }: DialogRootProps) {
  return (
    <Dialog.Root
      data-slot="dialog"
      {...props}
      onOpenChange={stayOpenOnDoubleClick(onOpenChange)}
    />
  )
}

const sheetClass =
  'grid-cols-[minmax(0,1fr)] gap-4 p-6 lg:data-[starting-style]:scale-95 lg:data-[ending-style]:scale-95 max-lg:max-w-full max-lg:rounded-t-2xl max-lg:rounded-b-none max-lg:border-x-0 max-lg:border-b-0 max-lg:pb-[max(env(safe-area-inset-bottom),1.5rem)] max-lg:data-[starting-style]:translate-y-full max-lg:data-[ending-style]:translate-y-full'

const dialogContentSizeClass = {
  sm: `${sheetClass} lg:max-w-sm`,
  md: `${sheetClass} lg:max-w-md`,
  default: `${sheetClass} lg:max-w-lg`,
  wide: 'gap-0 p-0 overflow-hidden max-w-[calc(100%-2rem)] h-[min(40rem,calc(100dvh-2rem))] sm:max-w-[min(56rem,calc(100vw-4rem))] data-[starting-style]:scale-95 data-[ending-style]:scale-95',
  full: 'gap-3 p-4 max-w-[90vw] h-[90vh] grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] data-[starting-style]:scale-95 data-[ending-style]:scale-95',
}

function SheetViewport({ children }: { children: React.ReactNode }) {
  const keyboardHeight = useKeyboardViewportHeight()
  return (
    <Dialog.Viewport
      className="fixed inset-0 z-overlay flex justify-center items-end lg:items-center"
      style={keyboardHeight ? { height: keyboardHeight } : undefined}
    >
      {children}
    </Dialog.Viewport>
  )
}

function DialogContent({
  children,
  size = 'default',
  ...props
}: Omit<React.ComponentProps<typeof Dialog.Popup>, 'className'> & {
  size?: keyof typeof dialogContentSizeClass
}) {
  const popup = (
    <Dialog.Popup
      data-slot="dialog-content"
      className={clsx(
        'relative grid w-full rounded-lg border border-line shadow-dialog bg-surface-raised text-foreground transition-all duration-200 motion-reduce:transition-none outline-none data-[starting-style]:opacity-0 data-[ending-style]:opacity-0',
        dialogContentSizeClass[size],
      )}
      {...props}
    >
      <CloseOnBack />
      {children}
      <Dialog.Close
        data-slot="dialog-close"
        className="absolute top-2 right-2 flex items-center justify-center size-8 rounded-sm opacity-70 transition-opacity duration-150 bg-transparent border-none cursor-pointer p-0 text-muted pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5 hover:opacity-100 focus-visible:opacity-100 disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:size-4 [&_svg]:stroke-[3]"
      >
        <XIcon />
        <span className="sr-only">Close</span>
      </Dialog.Close>
    </Dialog.Popup>
  )

  return (
    <Dialog.Portal data-slot="dialog-portal">
      <Dialog.Backdrop
        data-slot="dialog-overlay"
        className={DIALOG_BACKDROP_CLASS}
      />
      {size === 'wide' || size === 'full' ? (
        <Dialog.Viewport className="fixed inset-0 z-overlay flex items-center justify-center">
          {popup}
        </Dialog.Viewport>
      ) : (
        <SheetViewport>{popup}</SheetViewport>
      )}
    </Dialog.Portal>
  )
}

function DialogHeader(props: Unstyled<'div'>) {
  return (
    <div
      data-slot="dialog-header"
      {...props}
      className="flex flex-col gap-2 pr-6 text-left"
    />
  )
}

function DialogTitle(props: Unstyled<typeof Dialog.Title>) {
  return (
    <Dialog.Title
      data-slot="dialog-title"
      {...props}
      className="text-lg leading-tight font-semibold break-words"
    />
  )
}

function DialogDescription({
  srOnly = false,
  ...props
}: Unstyled<typeof Dialog.Description> & { srOnly?: boolean }) {
  return (
    <Dialog.Description
      data-slot="dialog-description"
      {...props}
      className={srOnly ? 'sr-only' : 'text-sm text-muted'}
    />
  )
}

function DialogFooter({
  start,
  children,
  ...props
}: Unstyled<'div'> & { start?: React.ReactNode }) {
  return (
    <div
      data-slot="dialog-footer"
      {...props}
      className="flex flex-wrap justify-end gap-2 max-sm:[&>[data-slot=button]]:flex-1 pointer-coarse:[&_[data-slot=button]]:h-11"
    >
      {start && (
        <div className="mr-auto flex flex-col max-sm:basis-full">{start}</div>
      )}
      {children}
    </div>
  )
}

export {
  DialogRoot as Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
}
