import {
  cloneElement,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react'
import { Menu } from '@base-ui/react/menu'
import {
  MenuActions,
  MenuPopup,
} from '@memomori-app/shade/core/components/atoms/menu'
import {
  Sheet,
  SheetActions,
} from '@memomori-app/shade/core/components/atoms/sheet'
import { useIsCompact } from '@memomori-app/shade/core/hooks/use-is-compact'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'

type ActionMenuProps = {
  actions: MenuAction[]
  title?: string
  description?: ReactNode
  trigger: ReactElement<{ onClick?: () => void; children?: ReactNode }>
  triggerContent: ReactNode
  side?: 'bottom' | 'right'
}

export function ActionMenu(props: ActionMenuProps) {
  return useIsCompact() ? (
    <ActionSheet {...props} />
  ) : (
    <ActionPopup {...props} />
  )
}

function ActionSheet({
  actions,
  title,
  description,
  trigger,
  triggerContent,
}: ActionMenuProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      {cloneElement(trigger, { onClick: () => setOpen(true) }, triggerContent)}
      <Sheet
        side="bottom"
        open={open}
        onOpenChange={setOpen}
        title={title}
        description={description}
      >
        <SheetActions
          actions={actions}
          onSelect={(action) => {
            setOpen(false)
            action.onClick()
          }}
        />
      </Sheet>
    </>
  )
}

function ActionPopup({
  actions,
  trigger,
  triggerContent,
  side = 'bottom',
}: ActionMenuProps) {
  const triggerRef = useRef<HTMLButtonElement>(null)

  return (
    <Menu.Root>
      <Menu.Trigger ref={triggerRef} render={trigger}>
        {triggerContent}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          className="z-overlay"
          side={side}
          sideOffset={4}
          align={side === 'right' ? 'end' : 'start'}
        >
          <MenuPopup finalFocus={() => triggerRef.current !== null}>
            <MenuActions actions={actions} />
          </MenuPopup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
