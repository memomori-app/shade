import { useState } from 'react'
import { ChevronDown, Ellipsis, Folder, House } from 'lucide-react'
import { clsx } from 'clsx'
import { Menu } from '@base-ui/react/menu'
import {
  MenuItem,
  MenuPopup,
} from '@memomori-app/shade/core/components/atoms/menu'
import {
  Sheet,
  SheetActions,
  SHEET_ICON_SIZE,
} from '@memomori-app/shade/core/components/atoms/sheet'
import type { Crumb } from '@memomori-app/shade/core/components/molecules/breadcrumbs'
import { useIsCompact } from '@memomori-app/shade/core/hooks/use-is-compact'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'

type FolderSelectProps = {
  path: readonly Crumb[]
  menu?: MenuAction[]
  takesDrops?: boolean
}

const TITLE =
  'flex min-w-0 items-center gap-1.5 text-left font-semibold text-foreground max-lg:gap-2 max-lg:text-[1.625rem] max-lg:font-bold max-lg:leading-tight max-lg:tracking-tight'

const TRIGGER = clsx(
  TITLE,
  'cursor-pointer rounded border-none bg-transparent p-0 lg:hover:text-secondary',
)

function FolderTitle({ name }: { name: string }) {
  return (
    <>
      <span className="truncate">{name}</span>
      <ChevronDown className="size-3.5 shrink-0 text-muted max-lg:size-4.5" />
    </>
  )
}

export function FolderSelect(props: FolderSelectProps) {
  const isCompact = useIsCompact()
  const { path, menu = [] } = props
  const page = path.at(-1)
  if (!page) return null
  if (path.length < 2 && !(isCompact && menu.length > 0))
    return (
      <span aria-current="page" className={TITLE}>
        <span className="truncate">{page.label}</span>
      </span>
    )
  return isCompact ? <FolderSheet {...props} /> : <FolderMenu {...props} />
}

function FolderMenu({ path, takesDrops }: FolderSelectProps) {
  const [open, setOpen] = useState(false)
  const last = path.length - 1

  return (
    <Menu.Root modal={false} open={open} onOpenChange={setOpen}>
      <Menu.Trigger
        className={TRIGGER}
        title="Folders above"
        data-drop-menu={takesDrops ? '' : undefined}
      >
        <FolderTitle name={path[last].label} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          className="z-overlay"
          side="bottom"
          sideOffset={6}
          align="start"
        >
          <MenuPopup>
            {path.map((crumb, index) => (
              <MenuItem
                key={`${index}:${crumb.label}`}
                current={index === last}
                data-drop-directory={takesDrops ? crumb.directory : undefined}
                onClick={index === last ? undefined : crumb.onClick}
              >
                {index === 0 ? <House size={16} /> : <Folder size={16} />}
                {crumb.label}
              </MenuItem>
            ))}
          </MenuPopup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}

function FolderSheet({ path, menu = [] }: FolderSelectProps) {
  const [shown, setShown] = useState<'folders' | 'actions' | null>(null)
  const last = path.length - 1
  const folders: MenuAction[] = path.map((crumb, index) => ({
    key: `${index}:${crumb.label}`,
    label: crumb.label,
    icon:
      index === 0 ? (
        <House size={SHEET_ICON_SIZE} />
      ) : (
        <Folder size={SHEET_ICON_SIZE} />
      ),
    current: index === last,
    onClick: () => {
      if (index !== last) crumb.onClick?.()
    },
  }))
  const actions: MenuAction = {
    key: 'actions',
    label: 'Directory actions',
    icon: <Ellipsis size={SHEET_ICON_SIZE} />,
    separatorBefore: true,
    onClick: () => setShown('actions'),
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="menu"
        className={TRIGGER}
        onClick={() => setShown('folders')}
      >
        <FolderTitle name={path[last].label} />
      </button>
      <Sheet
        side="bottom"
        open={shown === 'folders'}
        onOpenChange={(open) => !open && setShown(null)}
      >
        <SheetActions
          actions={menu.length > 0 ? [...folders, actions] : folders}
          onSelect={(action) => {
            setShown(null)
            action.onClick()
          }}
        />
      </Sheet>
      <Sheet
        side="bottom"
        title={path[last].label}
        open={shown === 'actions'}
        onOpenChange={(open) => !open && setShown(null)}
      >
        <SheetActions
          actions={menu}
          onSelect={(action) => {
            setShown(null)
            action.onClick()
          }}
        />
      </Sheet>
    </>
  )
}
