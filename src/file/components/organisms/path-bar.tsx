import type { ComponentProps, ReactNode } from 'react'
import { clsx } from 'clsx'
import { ChevronLeft, Ellipsis, Search } from 'lucide-react'
import { Grid } from '@memomori-app/shade/core/components/atoms/grid'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { ActionMenu } from '@memomori-app/shade/core/components/molecules/action-menu'
import {
  BreadcrumbPage,
  Breadcrumbs,
  CompactBreadcrumbs,
  type Crumb,
} from '@memomori-app/shade/core/components/molecules/breadcrumbs'
import { CrumbActionsMenu } from '@memomori-app/shade/file/components/molecules/crumb-actions-menu'
import { TitleActionsMenu } from '@memomori-app/shade/file/components/molecules/title-actions-menu'
import { useIsCompact } from '@memomori-app/shade/core/hooks/use-is-compact'
import { usePrefetchIntent } from '@memomori-app/shade/core/hooks/use-prefetch-intent'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'
import { getBaseName } from '@memomori-app/shade/core/utils/path'
import { routerLinkClick } from '@memomori-app/shade/core/utils/router-link'
import { FolderSelect } from '@memomori-app/shade/file/components/molecules/folder-select'
import {
  SortMenu,
  type ListSort,
} from '@memomori-app/shade/file/components/molecules/sort-menu'
import { MenubarTitle } from '@memomori-app/shade/file/components/molecules/menubar-title'
import { SelectionToolbar } from '@memomori-app/shade/file/components/molecules/selection-toolbar'
import type { ListingSelection } from '@memomori-app/shade/file/state/domain/listing'

export type PathBarFile = Omit<ComponentProps<typeof MenubarTitle>, 'menu'> & {
  description?: ReactNode
}

export type PathBarProps = {
  path?: Crumb[]
  file?: PathBarFile
  leading?: ReactNode
  controls?: ReactNode
  actions?: ReactNode
  compactActions?: ReactNode
  menu?: MenuAction[]
  compactMenu?: MenuAction[]
  sort?: ListSort
  narrow?: boolean
  takesDrops?: boolean
  onSearch?: () => void
  selection?: ListingSelection
  end?: ReactNode
}

const BAR_ICON =
  '-my-1 flex size-11 shrink-0 items-center justify-center rounded border-none bg-transparent p-0 text-muted cursor-pointer active:text-foreground'

function BackLink({ to }: { to: Crumb }) {
  const prefetch = usePrefetchIntent(to.onPrefetch)
  return (
    <a
      {...prefetch}
      href={to.href}
      onClick={routerLinkClick(to.onClick)}
      aria-label={`Back to ${to.label}`}
      className="-ml-2.5 flex h-11 min-w-0 items-center gap-1 rounded pr-2 text-base text-foreground no-underline active:text-muted"
    >
      <ChevronLeft size={20} className="shrink-0" />
      <span className="truncate">{to.label}</span>
    </a>
  )
}

function CompactFileBar({
  path = [],
  file: { description, ...file },
  controls,
  compactActions,
  menu = [],
  compactMenu = menu,
}: PathBarProps & { file: PathBarFile }) {
  const back = path.at(-1)

  return (
    <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
      {file.editing ? (
        <MenubarTitle {...file} />
      ) : back ? (
        <BackLink to={back} />
      ) : (
        <MenubarTitle {...file} />
      )}
      <div className="ml-auto flex shrink-0 items-center gap-1 *:empty:hidden">
        {controls}
        {compactActions}
        {compactMenu.length > 0 && (
          <ActionMenu
            actions={compactMenu}
            title={getBaseName(file.fileName) || 'Untitled'}
            description={description}
            trigger={
              <button
                type="button"
                aria-label="File actions"
                aria-haspopup="menu"
                className={clsx(BAR_ICON, '-mr-3 text-foreground')}
              />
            }
            triggerContent={<Ellipsis size={20} />}
          />
        )}
      </div>
    </div>
  )
}

function FolderBar({
  path = [],
  controls,
  menu,
  sort,
  takesDrops,
  onSearch,
  end,
}: PathBarProps) {
  return (
    <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
      <FolderSelect path={path} menu={menu} takesDrops={takesDrops} />
      <div className="flex shrink-0 items-center gap-1 text-muted max-lg:gap-2.5">
        {onSearch && (
          <IconButton
            size="toolbar"
            tone="muted"
            label="Search"
            onClick={onSearch}
          >
            <Search />
          </IconButton>
        )}
        {sort && <SortMenu {...sort} />}
        {controls}
        {end}
      </div>
    </div>
  )
}

function CompactPageBar({ path = [], controls, menu, end }: PathBarProps) {
  const page = path.at(-1)
  const parents = path.slice(0, -1)
  const hasParents = parents.length > 0
  const columns: ('auto' | 'fill')[] = ['fill']
  if (controls) columns.push('auto')
  if (end) columns.push('auto')

  return (
    <Grid fill align="center" gap={2} rowGap={1} columns={columns}>
      {hasParents && (
        <div className={clsx('flex min-w-0', controls && 'col-span-2')}>
          <CompactBreadcrumbs path={parents} />
        </div>
      )}
      <span className="flex min-w-0">
        {page && (
          <TitleActionsMenu
            title={page.label}
            actions={menu}
            label="Directory actions"
          />
        )}
      </span>
      {controls && (
        <div className="shrink-0 flex items-center gap-1">{controls}</div>
      )}
      {end && (
        <div
          className={clsx(
            'col-end-[-1] row-start-1',
            hasParents && 'row-end-3',
          )}
        >
          {end}
        </div>
      )}
    </Grid>
  )
}

export function PathBar(bar: PathBarProps) {
  const isCompact = useIsCompact()
  const {
    path = [],
    file,
    leading,
    controls,
    actions,
    menu = [],
    sort,
    narrow = false,
    selection,
    end,
  } = bar

  if (selection && selection.count > 0) {
    return (
      <SelectionToolbar
        count={selection.count}
        onClear={selection.onClear}
        actions={selection.actions}
        fill
        narrow={narrow}
      />
    )
  }
  if (!file && (narrow || (isCompact && sort))) return <FolderBar {...bar} />
  if (isCompact)
    return file ? (
      <CompactFileBar {...bar} file={file} />
    ) : (
      <CompactPageBar {...bar} />
    )

  const page = file ? undefined : path.at(-1)
  const { description: _description, ...title } = file ?? { fileName: '' }

  return (
    <div className="flex items-center gap-x-4 gap-y-2 flex-1 min-w-0 text-base">
      <div className="flex items-center gap-2 min-w-0 flex-1">
        {leading}
        {file && path.length === 0 ? (
          <MenubarTitle {...title} menu={menu} />
        ) : (
          <Breadcrumbs path={file ? path : path.slice(0, -1)}>
            {file && <MenubarTitle {...title} menu={menu} />}
            {page && <BreadcrumbPage>{page.label}</BreadcrumbPage>}
            {page && menu.length > 0 && (
              <CrumbActionsMenu
                actions={menu}
                title={page.label}
                label="Directory actions"
              />
            )}
          </Breadcrumbs>
        )}
      </div>
      {(actions || controls || end) && (
        <div className="ml-auto shrink-0 flex items-center gap-1.5">
          {controls}
          {actions}
          {end}
        </div>
      )}
    </div>
  )
}
