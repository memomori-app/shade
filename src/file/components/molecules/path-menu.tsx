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
} from '@memomori-app/shade/core/components/atoms/sheet'
import { PAGE_TITLE } from '@memomori-app/shade/core/components/atoms/page-title'
import {
  crumbKey,
  type Crumb,
} from '@memomori-app/shade/core/components/molecules/breadcrumbs'
import { useIsCompact } from '@memomori-app/shade/core/hooks/use-is-compact'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'

type PathMenuProps = {
  path: readonly Crumb[]
  menu?: MenuAction[]
}

const TITLE = clsx(
  'flex min-w-0 items-center gap-1.5 text-left max-lg:gap-2',
  PAGE_TITLE,
)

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

export function PathMenu(props: PathMenuProps) {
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

function openCrumb({ href, onClick }: Crumb) {
  if (onClick) onClick()
  else if (href) window.location.assign(href)
}

function folderActions(path: readonly Crumb[]): MenuAction[] {
  return path.map((crumb, index) => {
    const Icon = index === 0 ? House : Folder
    const current = index === path.length - 1
    return {
      key: crumbKey(crumb, index),
      label: crumb.label,
      icon: <Icon size={16} />,
      current,
      onClick: () => {
        if (!current) openCrumb(crumb)
      },
    }
  })
}

function FolderMenu({ path }: PathMenuProps) {
  const takesDrops = path.some((crumb) => crumb.directory !== undefined)

  return (
    <Menu.Root modal={false}>
      <Menu.Trigger
        className={TRIGGER}
        title="Folders above"
        data-drop-menu={takesDrops ? '' : undefined}
      >
        <FolderTitle name={path[path.length - 1].label} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          className="z-overlay"
          side="bottom"
          sideOffset={6}
          align="start"
        >
          <MenuPopup>
            {folderActions(path).map((folder, index) => (
              <MenuItem
                key={folder.key}
                current={folder.current}
                data-drop-directory={path[index].directory}
                onClick={folder.onClick}
              >
                {folder.icon}
                {folder.label}
              </MenuItem>
            ))}
          </MenuPopup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}

function FolderSheet({ path, menu = [] }: PathMenuProps) {
  const [shown, setShown] = useState<'folders' | 'actions' | null>(null)
  const folders = folderActions(path)
  const run = (action: MenuAction) => {
    setShown(null)
    action.onClick()
  }
  const actions: MenuAction = {
    key: 'actions',
    label: 'Directory actions',
    icon: <Ellipsis size={16} />,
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
        <FolderTitle name={path[path.length - 1].label} />
      </button>
      <Sheet
        side="bottom"
        open={shown === 'folders'}
        onOpenChange={(open) => !open && setShown(null)}
      >
        <SheetActions
          actions={menu.length > 0 ? [...folders, actions] : folders}
          onSelect={run}
        />
      </Sheet>
      <Sheet
        side="bottom"
        title={path[path.length - 1].label}
        open={shown === 'actions'}
        onOpenChange={(open) => !open && setShown(null)}
      >
        <SheetActions actions={menu} onSelect={run} />
      </Sheet>
    </>
  )
}
