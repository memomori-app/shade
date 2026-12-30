import { Fragment, Suspense, type ReactNode } from 'react'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { clsx } from 'clsx'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'
import { useOpenedOnce } from '@memomori-app/shade/core/hooks/use-opened-once'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'
import { preloadable } from '@memomori-app/shade/core/utils/preloadable'
import { Divider } from '@memomori-app/shade/core/components/atoms/divider'

export type SheetProps = {
  side: 'bottom' | 'left' | 'right'
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  description?: ReactNode
  children: ReactNode
}

const drawer = preloadable(() =>
  import('@memomori-app/shade/core/components/atoms/sheet-drawer').then(
    (module) => module.SheetDrawer,
  ),
)

export const loadSheet = drawer.preload

export const SHEET_ICON_SIZE = 20

export function Sheet(props: SheetProps) {
  const opened = useOpenedOnce(props.open)
  if (!opened) return null

  return (
    <Suspense>
      <drawer.Component {...props} />
    </Suspense>
  )
}

export function SheetItem({
  icon,
  label,
  trailing,
  danger,
  render = <button type="button" />,
  ...props
}: Omit<
  useRender.ComponentProps<'button'>,
  'children' | 'className' | 'style'
> & {
  icon: ReactNode
  label: ReactNode
  trailing?: ReactNode
  danger?: boolean
}) {
  return useRender({
    render,
    props: mergeProps<'button'>(
      {
        className: clsx(
          'flex items-center gap-3 px-3 py-3 rounded-lg text-base text-left no-underline active:bg-surface-hover disabled:opacity-60 aria-[current]:font-semibold',
          danger ? 'text-danger' : 'text-foreground',
        ),
        children: (
          <>
            <span className="shrink-0 empty:hidden [&_svg]:size-5">{icon}</span>
            {label}
            {trailing && <span className="ml-auto shrink-0">{trailing}</span>}
          </>
        ),
      },
      props,
    ),
  })
}

export function SheetActions({
  actions,
  onSelect,
}: {
  actions: readonly MenuAction[]
  onSelect: (action: MenuAction) => void
}) {
  return actions.map((action) => (
    <Fragment key={action.key}>
      {action.separatorBefore && <Divider />}
      <SheetItem
        icon={action.pending ? <Spinner size={SHEET_ICON_SIZE} /> : action.icon}
        label={action.label}
        trailing={action.trailing}
        danger={action.danger}
        disabled={action.disabled}
        aria-current={action.current || undefined}
        onClick={() => onSelect(action)}
      />
    </Fragment>
  ))
}
