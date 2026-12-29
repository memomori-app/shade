import type { ReactNode } from 'react'
import { clsx } from 'clsx'
import { Ellipsis, Undo2 } from 'lucide-react'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { Grid } from '@memomori-app/shade/core/components/atoms/grid'
import { MiddleTruncate } from '@memomori-app/shade/core/components/atoms/middle-truncate'
import { ActionMenu } from '@memomori-app/shade/core/components/molecules/action-menu'
import {
  BreadcrumbPage,
  Breadcrumbs,
  CompactBreadcrumbs,
  type Crumb,
} from '@memomori-app/shade/core/components/molecules/breadcrumbs'
import { CrumbActionsMenu } from '@memomori-app/shade/core/components/molecules/crumb-actions-menu'
import { TitleActionsMenu } from '@memomori-app/shade/core/components/molecules/title-actions-menu'
import { useIsCompact } from '@memomori-app/shade/core/hooks/use-is-compact'
import { usePrefetchIntent } from '@memomori-app/shade/core/hooks/use-prefetch-intent'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'
import { getBaseName, getExtension } from '@memomori-app/shade/core/utils/path'
import { routerLinkClick } from '@memomori-app/shade/core/utils/router-link'
import { FileIcon } from '@memomori-app/shade/file/components/atoms/file-icon'
import { MenubarTitle } from '@memomori-app/shade/file/components/molecules/menubar-title'
import { SelectionToolbar } from '@memomori-app/shade/file/components/molecules/selection-toolbar'
import type { ListingSelection } from '@memomori-app/shade/file/state/domain/listing'

export type PathBarFile = {
  fileName: string
  href?: string
  onOpen?: () => void
  editing?: boolean
  onSubmitRename?: (fileName: string) => void
  onCancelRename?: () => void
}

export type PathBarTrail = {
  path: [Crumb, ...Crumb[]]
  actions?: MenuAction[]
}

export type PathBarProps = {
  siteMenu?: ReactNode
  trail?: PathBarTrail
  file?: PathBarFile
  title?: string
  parents?: Crumb[]
  controls?: ReactNode
  actions?: ReactNode
  compactActions?: ReactNode
  compactMenu?: MenuAction[]
  selection?: ListingSelection
}

function CompactBar({
  path,
  title,
  trailing,
  siteMenu,
}: {
  path?: Crumb[]
  title: ReactNode
  trailing?: ReactNode
  siteMenu?: ReactNode
}) {
  const hasPath = path !== undefined && path.length > 0
  const columns: ('auto' | 'fill')[] = ['fill']
  if (trailing) columns.push('auto')
  if (siteMenu) columns.push('auto')
  return (
    <Grid fill align="center" gap={2} rowGap={1} columns={columns}>
      {hasPath && (
        <div className={clsx('flex min-w-0', trailing && 'col-span-2')}>
          <CompactBreadcrumbs path={path} />
        </div>
      )}
      <span className="flex min-w-0">{title}</span>
      {trailing && (
        <div className="shrink-0 flex items-center gap-1">{trailing}</div>
      )}
      {siteMenu && (
        <div
          className={clsx('col-end-[-1] row-start-1', hasPath && 'row-end-3')}
        >
          {siteMenu}
        </div>
      )}
    </Grid>
  )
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
      aria-label={to.label}
      className={clsx(BAR_ICON, '-ml-3.5')}
    >
      <Undo2 size={16} />
    </a>
  )
}

function CompactFileBar({
  bar,
  file,
}: {
  bar: PathBarProps
  file: PathBarFile
}) {
  const { trail, controls, compactActions } = bar
  const back = trail?.path.at(-1)
  const menu = bar.compactMenu ?? trail?.actions ?? []
  const fileName = file.fileName || 'Untitled'

  return (
    <div
      className={clsx(
        'grid min-w-0 flex-1 items-center gap-3',
        file.editing
          ? 'grid-cols-[auto_minmax(0,1fr)_auto]'
          : 'grid-cols-[1fr_minmax(0,auto)_1fr]',
      )}
    >
      <Flex>{back && <BackLink to={back} />}</Flex>
      {file.editing ? (
        <MenubarTitle {...file} />
      ) : (
        <span
          aria-current="page"
          className="flex min-w-0 items-center gap-1.5 text-sm text-muted"
        >
          <span className="shrink-0 text-faint">
            <FileIcon extension={getExtension(fileName)} size={16} />
          </span>
          <MiddleTruncate text={getBaseName(fileName)} />
        </span>
      )}
      <div className="flex items-center justify-end gap-1 *:empty:hidden">
        {controls}
        {compactActions}
        {menu.length > 0 && (
          <ActionMenu
            actions={menu}
            trigger={
              <button
                type="button"
                aria-label="File actions"
                aria-haspopup="menu"
                className={clsx(BAR_ICON, '-mr-3.5')}
              />
            }
            triggerContent={<Ellipsis size={16} />}
          />
        )}
      </div>
    </div>
  )
}

function CompactPageBar({
  siteMenu,
  trail,
  title,
  parents,
  controls,
}: PathBarProps) {
  if (trail) {
    return (
      <CompactBar
        siteMenu={siteMenu}
        path={trail.path.slice(0, -1)}
        title={
          <TitleActionsMenu
            title={trail.path.at(-1)!.label}
            actions={trail.actions}
            label="Directory actions"
          />
        }
        trailing={controls}
      />
    )
  }
  return (
    <CompactBar
      siteMenu={siteMenu}
      path={parents}
      title={title && <TitleActionsMenu title={title} label="Page actions" />}
      trailing={controls}
    />
  )
}

export function PathBar(bar: PathBarProps) {
  const isCompact = useIsCompact()
  const { siteMenu, trail, file, parents, controls, actions, selection } = bar

  if (selection && selection.count > 0) {
    return (
      <SelectionToolbar
        count={selection.count}
        onClear={selection.onClear}
        actions={selection.actions}
        fill
      />
    )
  }
  if (isCompact)
    return file ? (
      <CompactFileBar bar={bar} file={file} />
    ) : (
      <CompactPageBar {...bar} />
    )

  const title = file ? (
    <MenubarTitle {...file} />
  ) : (
    bar.title && (
      <span className="truncate text-base font-semibold text-foreground">
        {bar.title}
      </span>
    )
  )
  const open = trail?.path.at(-1)

  return (
    <div className="flex items-center gap-x-4 gap-y-2 flex-1 min-w-0 text-base">
      <div className="flex items-center gap-1 min-w-0">
        <Breadcrumbs
          path={trail?.path.slice(0, title ? undefined : -1) ?? parents ?? []}
        >
          {title || (open && <BreadcrumbPage>{open.label}</BreadcrumbPage>)}
          {trail?.actions && (
            <CrumbActionsMenu
              actions={trail.actions}
              title={file?.fileName ?? open!.label}
              label={file ? 'File actions' : 'Directory actions'}
            />
          )}
        </Breadcrumbs>
      </div>
      {(actions || controls || siteMenu) && (
        <div className="ml-auto shrink-0 flex items-center gap-1.5">
          {controls}
          {actions}
          {siteMenu}
        </div>
      )}
    </div>
  )
}
