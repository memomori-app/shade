import { useRef, type ReactElement, type ReactNode } from 'react'
import { Menu } from '@base-ui/react/menu'
import {
  MenuActions,
  MenuPopup,
  MenuSeparator,
} from '@memomori-app/shade/core/components/atoms/menu'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { useIsCompact } from '@memomori-app/shade/core/hooks/use-is-compact'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'

function focusLeftMenu() {
  const active = document.activeElement
  return (
    active !== null &&
    active !== document.body &&
    !active.closest('[role="menu"]')
  )
}

export function ActionMenu({
  actions,
  title,
  description,
  trigger,
  triggerContent,
  side = 'bottom',
}: {
  actions: MenuAction[]
  title?: string
  description?: ReactNode
  trigger: ReactElement
  triggerContent: ReactNode
  side?: 'bottom' | 'right'
}) {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const isCompact = useIsCompact()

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
          collisionPadding={8}
        >
          <MenuPopup
            finalFocus={() => triggerRef.current !== null && !focusLeftMenu()}
          >
            {isCompact && title && (
              <>
                <div className="max-w-60 px-2.5 py-2 wrap-anywhere">
                  <Text strong>{title}</Text>
                  {description && (
                    <Text variant="caption" truncate>
                      {description}
                    </Text>
                  )}
                </div>
                <MenuSeparator />
              </>
            )}
            <MenuActions actions={actions} />
          </MenuPopup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
