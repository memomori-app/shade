import { useMemo, type RefObject } from 'react'
import type { EditorState } from '@codemirror/state'
import type { EditorView } from '@codemirror/view'
import { ContextMenu } from '@base-ui/react/context-menu'
import { Menu } from '@base-ui/react/menu'
import { MenuPopup } from '@memomori-app/shade/core/components/atoms/menu'
import { useHeldWhileClosed } from '@memomori-app/shade/core/hooks/use-held-while-closed'
import { LayoutItems } from '@memomori-app/shade/markdown/components/molecules/layout-items'
import type { LayoutMenuRequest } from '@memomori-app/shade/markdown/lib/codemirror/live-view/live-view'
import {
  layoutGroups,
  type LayoutToolMenu,
} from '@memomori-app/shade/markdown/lib/layout-tools'

type LayoutMenuProps = {
  request: LayoutMenuRequest | null
  viewRef: RefObject<EditorView | null>
  menus: (state: EditorState) => readonly LayoutToolMenu[]
  onClose: () => void
}

export function LayoutMenu({
  request,
  viewRef,
  menus,
  onClose,
}: LayoutMenuProps) {
  const open = request !== null
  const shown = useHeldWhileClosed(open, request)
  const current = useMemo(() => {
    const view = viewRef.current
    return request && view ? menus(view.state) : null
  }, [request, menus, viewRef])
  const list = useHeldWhileClosed(open, current) ?? []

  return (
    <ContextMenu.Root>
      <Menu.Root open={open} onOpenChange={(next) => !next && onClose()}>
        <Menu.Portal>
          <Menu.Positioner
            className="z-overlay"
            anchor={shown && { getBoundingClientRect: () => shown.anchor }}
            side="bottom"
            align="end"
            sideOffset={4}
            collisionPadding={8}
          >
            <MenuPopup
              finalFocus={() => {
                const view = viewRef.current
                if (!view?.dom.contains(document.activeElement)) view?.focus()
                return false
              }}
            >
              <LayoutItems groups={layoutGroups(list)} viewRef={viewRef} />
            </MenuPopup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </ContextMenu.Root>
  )
}
