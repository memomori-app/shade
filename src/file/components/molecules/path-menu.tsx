import { ChevronDown, Folder, House } from 'lucide-react'
import { clsx } from 'clsx'
import { Menu } from '@base-ui/react/menu'
import {
  MenuActions,
  MenuItem,
  MenuPopup,
  MenuSeparator,
} from '@memomori-app/shade/core/components/atoms/menu'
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
  return <FolderMenu {...props} />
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

function FolderMenu({ path, menu = [] }: PathMenuProps) {
  const isCompact = useIsCompact()
  const takesDrops = path.some((crumb) => crumb.directory !== undefined)

  return (
    <Menu.Root modal={isCompact}>
      <Menu.Trigger
        className={TRIGGER}
        title={isCompact ? undefined : 'Folders above'}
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
          collisionPadding={8}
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
            {isCompact && menu.length > 0 && (
              <>
                <MenuSeparator />
                <MenuActions actions={menu} />
              </>
            )}
          </MenuPopup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
