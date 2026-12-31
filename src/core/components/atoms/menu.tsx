import {
  Fragment,
  useEffect,
  useState,
  type ComponentProps,
  type ReactNode,
} from 'react'
import { ContextMenu } from '@base-ui/react/context-menu'
import { Menu } from '@base-ui/react/menu'
import { clsx } from 'clsx'
import { Check, ChevronRight } from 'lucide-react'
import {
  CloseOnBack,
  pressEscape,
} from '@memomori-app/shade/core/components/atoms/close-on-back'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'
import { surfaceClass } from '@memomori-app/shade/core/components/atoms/surface'

const DONE_MS = 1000

const ITEM_CLASS =
  'flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 outline-none select-none pointer-coarse:gap-3 pointer-coarse:px-2.5 pointer-coarse:py-2.5 data-[highlighted]:bg-surface-hover'

export function MenuPopup({
  children,
  ...props
}: Omit<ComponentProps<typeof Menu.Popup>, 'className'>) {
  return (
    <Menu.Popup
      className={clsx(
        surfaceClass(),
        'max-h-(--available-height) min-w-44 overflow-y-auto overscroll-contain p-1 text-sm pointer-coarse:min-w-52',
      )}
      {...props}
    >
      <CloseOnBack />
      {children}
    </Menu.Popup>
  )
}

export function ContextMenuPopup(props: ComponentProps<typeof MenuPopup>) {
  return (
    <ContextMenu.Portal>
      <ContextMenu.Positioner className="z-overlay" sideOffset={4}>
        <MenuPopup {...props} />
      </ContextMenu.Positioner>
    </ContextMenu.Portal>
  )
}

export function MenuItem({
  danger,
  current,
  ...props
}: Omit<ComponentProps<typeof Menu.Item>, 'className'> & {
  danger?: boolean
  current?: boolean
}) {
  return (
    <Menu.Item
      className={clsx(
        ITEM_CLASS,
        'data-[disabled]:cursor-default data-[disabled]:opacity-50',
        danger && 'text-danger',
        current && 'bg-selected-surface font-semibold',
      )}
      aria-current={current || undefined}
      {...props}
    />
  )
}

export function MenuSeparator() {
  return <Menu.Separator className="my-1 h-px bg-surface-active" />
}

export function MenuActions({ actions }: { actions: readonly MenuAction[] }) {
  return actions.map((action) => (
    <Fragment key={action.key}>
      {action.separatorBefore && <MenuSeparator />}
      {action.doneLabel === undefined ? (
        <MenuItem {...itemProps(action)} onClick={action.onClick}>
          <ItemContent {...action} />
        </MenuItem>
      ) : (
        <ConfirmingItem action={action} doneLabel={action.doneLabel} />
      )}
    </Fragment>
  ))
}

const itemProps = ({ danger, current, disabled }: MenuAction) => ({
  danger,
  current,
  disabled,
})

function ItemContent({
  pending,
  icon,
  label,
  trailing,
}: Pick<MenuAction, 'pending' | 'icon' | 'label' | 'trailing'>) {
  return (
    <>
      {pending ? <Spinner size={16} /> : icon}
      {label}
      {trailing && <span className="ml-auto">{trailing}</span>}
    </>
  )
}

function ConfirmingItem({
  action,
  doneLabel,
}: {
  action: MenuAction
  doneLabel: string
}) {
  const [phase, setPhase] = useState<'idle' | 'running' | 'done' | 'failed'>(
    'idle',
  )

  useEffect(() => {
    if (phase === 'failed') pressEscape()
    if (phase !== 'done') return
    const timer = setTimeout(pressEscape, DONE_MS)
    return () => clearTimeout(timer)
  }, [phase])

  async function run() {
    if (phase !== 'idle') return
    setPhase('running')
    const done = await action.onClick()
    setPhase(done === false ? 'failed' : 'done')
  }

  return (
    <MenuItem
      {...itemProps(action)}
      closeOnClick={false}
      onClick={() => void run()}
    >
      {phase === 'done' ? (
        <ItemContent icon={<Check size={16} />} label={doneLabel} />
      ) : (
        <ItemContent {...action} />
      )}
      <span role="status" className="sr-only">
        {phase === 'done' && doneLabel}
      </span>
    </MenuItem>
  )
}

export function Submenu({
  label,
  icon,
  children,
}: {
  label: string
  icon?: ReactNode
  children: ReactNode
}) {
  return (
    <Menu.SubmenuRoot>
      <Menu.SubmenuTrigger
        className={clsx(ITEM_CLASS, 'data-[popup-open]:bg-surface-hover')}
      >
        {icon}
        {label}
        <ChevronRight size={14} className="ml-auto" />
      </Menu.SubmenuTrigger>
      <Menu.Portal>
        <Menu.Positioner className="z-overlay" collisionPadding={8}>
          <MenuPopup>{children}</MenuPopup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.SubmenuRoot>
  )
}
