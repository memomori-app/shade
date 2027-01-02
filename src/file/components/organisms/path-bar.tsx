import type { ComponentProps, ReactNode, Ref } from 'react'
import { clsx } from 'clsx'
import { ChevronLeft, Ellipsis, Search } from 'lucide-react'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { PAGE_TITLE } from '@memomori-app/shade/core/components/atoms/page-title'
import { ActionMenu } from '@memomori-app/shade/core/components/molecules/action-menu'
import {
  BreadcrumbPage,
  Breadcrumbs,
  crumbLink,
  type Crumb,
} from '@memomori-app/shade/core/components/molecules/breadcrumbs'
import { CrumbActionsMenu } from '@memomori-app/shade/file/components/molecules/crumb-actions-menu'
import { useIsCompact } from '@memomori-app/shade/core/hooks/use-is-compact'
import { usePrefetchIntent } from '@memomori-app/shade/core/hooks/use-prefetch-intent'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'
import { getBaseName } from '@memomori-app/shade/core/utils/path'
import { PathMenu } from '@memomori-app/shade/file/components/molecules/path-menu'
import {
  SortMenu,
  type ListSort,
} from '@memomori-app/shade/file/components/molecules/sort-menu'
import { NameTag } from '@memomori-app/shade/file/components/atoms/name-tag'
import { PathBarTitle } from '@memomori-app/shade/file/components/molecules/path-bar-title'
import { SelectionToolbar } from '@memomori-app/shade/file/components/molecules/selection-toolbar'
import type { ListingSelection } from '@memomori-app/shade/file/state/domain/listing'

export type PathBarFile = Omit<ComponentProps<typeof PathBarTitle>, 'menu'> & {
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
  compactMenuRef?: Ref<HTMLButtonElement>
  sort?: ListSort
  narrow?: boolean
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
      {...crumbLink(to)}
      aria-label={`Back to ${to.label}`}
      className="-ml-2.5 flex h-11 min-w-0 items-center gap-1 rounded pr-2 text-base text-foreground no-underline active:text-muted"
    >
      <ChevronLeft size={20} className="shrink-0" />
      <span className="truncate">{to.label}</span>
    </a>
  )
}

function CompactMenu({
  label,
  ref,
  ...menu
}: {
  actions: MenuAction[]
  title?: string
  description?: ReactNode
  label: string
  ref?: Ref<HTMLButtonElement>
}) {
  if (menu.actions.length === 0) return null
  return (
    <ActionMenu
      {...menu}
      trigger={
        <button
          ref={ref}
          type="button"
          aria-label={label}
          className={clsx(BAR_ICON, '-mr-3')}
        />
      }
      triggerContent={<Ellipsis size={20} />}
    />
  )
}

function CompactFileBar({
  path = [],
  file: { description, ...file },
  controls,
  compactActions,
  menu = [],
  compactMenuRef,
}: PathBarProps & { file: PathBarFile }) {
  const back = path.at(-1)

  return (
    <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
      {back && !file.editing ? (
        <div className="flex min-w-0 items-center">
          <BackLink to={back} />
          <NameTag>{file.tag}</NameTag>
        </div>
      ) : (
        <PathBarTitle {...file} />
      )}
      <div className="ml-auto flex shrink-0 items-center gap-1 *:empty:hidden">
        {controls}
        {compactActions}
        <CompactMenu
          ref={compactMenuRef}
          actions={menu}
          title={getBaseName(file.fileName) || 'Untitled'}
          description={description}
          label={file.menuLabel ?? 'File actions'}
        />
      </div>
    </div>
  )
}

function FolderBar({
  path = [],
  leading,
  controls,
  menu,
  sort,
  onSearch,
  end,
}: PathBarProps) {
  return (
    <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2">
        {leading}
        <PathMenu path={path} menu={menu} />
      </div>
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

function CompactPageBar({ path = [], controls, menu = [], end }: PathBarProps) {
  const page = path.at(-1)
  const parent = path.at(-2)

  return (
    <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
      {parent ? (
        <BackLink to={parent} />
      ) : (
        page && (
          <span
            aria-current="page"
            className={clsx('min-w-0 truncate', PAGE_TITLE)}
          >
            {page.label}
          </span>
        )
      )}
      <div className="ml-auto flex shrink-0 items-center gap-1 empty:hidden">
        {controls}
        <CompactMenu
          actions={menu}
          title={page?.label}
          label="Folder actions"
        />
        {!parent && end}
      </div>
    </div>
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
  const title = file && <PathBarTitle {...file} menu={menu} />

  return (
    <div className="flex items-center gap-x-4 gap-y-2 flex-1 min-w-0 text-base">
      <div className="flex items-center gap-2 min-w-0 flex-1">
        {leading}
        {file && path.length === 0 ? (
          title
        ) : (
          <Breadcrumbs path={file ? path : path.slice(0, -1)}>
            {title}
            {page && <BreadcrumbPage>{page.label}</BreadcrumbPage>}
            {page && menu.length > 0 && (
              <CrumbActionsMenu actions={menu} label="Folder actions" />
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
