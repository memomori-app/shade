import type { ComponentProps, ReactNode } from 'react'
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
import { CrumbActionsMenu } from '@memomori-app/shade/file/components/molecules/crumb-actions-menu'
import { TitleActionsMenu } from '@memomori-app/shade/file/components/molecules/title-actions-menu'
import { useIsCompact } from '@memomori-app/shade/core/hooks/use-is-compact'
import { usePrefetchIntent } from '@memomori-app/shade/core/hooks/use-prefetch-intent'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'
import { getBaseName, getExtension } from '@memomori-app/shade/core/utils/path'
import { routerLinkClick } from '@memomori-app/shade/core/utils/router-link'
import { FileIcon } from '@memomori-app/shade/file/components/atoms/file-icon'
import { MenubarTitle } from '@memomori-app/shade/file/components/molecules/menubar-title'
import { SelectionToolbar } from '@memomori-app/shade/file/components/molecules/selection-toolbar'
import type { ListingSelection } from '@memomori-app/shade/file/state/domain/listing'

export type PathBarFile = ComponentProps<typeof MenubarTitle>

export type PathBarProps = {
  path?: Crumb[]
  file?: PathBarFile
  controls?: ReactNode
  actions?: ReactNode
  compactActions?: ReactNode
  menu?: MenuAction[]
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
      aria-label={to.label}
      className={clsx(BAR_ICON, '-ml-3.5')}
    >
      <Undo2 size={16} />
    </a>
  )
}

function CompactFileBar({
  path = [],
  file,
  controls,
  compactActions,
  menu = [],
}: PathBarProps & { file: PathBarFile }) {
  const back = path.at(-1)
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
  const { path = [], file, controls, actions, menu = [], selection, end } = bar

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
      <CompactFileBar {...bar} file={file} />
    ) : (
      <CompactPageBar {...bar} />
    )

  const page = file ? undefined : path.at(-1)

  return (
    <div className="flex items-center gap-x-4 gap-y-2 flex-1 min-w-0 text-base">
      <div className="flex items-center gap-1 min-w-0">
        <Breadcrumbs path={file ? path : path.slice(0, -1)}>
          {file && <MenubarTitle {...file} />}
          {page && <BreadcrumbPage>{page.label}</BreadcrumbPage>}
          {menu.length > 0 && (
            <CrumbActionsMenu
              actions={menu}
              title={file?.fileName ?? page?.label ?? ''}
              label={file ? 'File actions' : 'Directory actions'}
            />
          )}
        </Breadcrumbs>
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
