import { Fragment, type ReactNode } from 'react'
import { ChevronRight, Folder } from 'lucide-react'
import { clsx } from 'clsx'
import { MiddleTruncate } from '@memomori-app/shade/core/components/atoms/middle-truncate'
import { SHEET_ICON_SIZE } from '@memomori-app/shade/core/components/atoms/sheet'
import { ActionMenu } from '@memomori-app/shade/core/components/molecules/action-menu'
import { usePrefetchIntent } from '@memomori-app/shade/core/hooks/use-prefetch-intent'
import { routerLinkClick } from '@memomori-app/shade/core/utils/router-link'

export type Crumb = {
  label: string
  directory?: string
  href?: string
  onClick?: () => void
  onPrefetch?: () => void
}

const COMPACT_VISIBLE = 2
const COMPACT_SHORT = 8

const crumbKey = (crumb: Crumb, index: number) => `${index}:${crumb.label}`

function Separator() {
  return <ChevronRight size={14} className="shrink-0 text-faint" />
}

function CrumbLink({
  crumb: { href, onClick, onPrefetch },
  className,
  children,
}: {
  crumb: Crumb
  className?: string
  children: ReactNode
}) {
  const props = {
    ...usePrefetchIntent(onPrefetch),
    className: clsx(
      'shrink-0 whitespace-nowrap no-underline cursor-pointer text-muted hover:text-foreground',
      className,
    ),
    children,
  }

  if (href)
    return <a href={href} onClick={routerLinkClick(onClick)} {...props} />
  return <button type="button" onClick={onClick} {...props} />
}

export function BreadcrumbPage({ children }: { children: ReactNode }) {
  return (
    <span
      aria-current="page"
      className="shrink-0 whitespace-nowrap font-semibold text-foreground"
    >
      {children}
    </span>
  )
}

export function Breadcrumbs({
  path,
  children,
}: {
  path: readonly Crumb[]
  children?: ReactNode
}) {
  return (
    <nav
      aria-label="Path"
      className="flex items-center gap-1 min-w-0 -m-1 p-1 overflow-x-auto whitespace-nowrap"
    >
      {path.map((crumb, index) => (
        <Fragment key={crumbKey(crumb, index)}>
          <CrumbLink crumb={crumb}>{crumb.label}</CrumbLink>
          <Separator />
        </Fragment>
      ))}
      {children}
    </nav>
  )
}

export function CompactBreadcrumbs({ path }: { path: readonly Crumb[] }) {
  return (
    <nav
      aria-label="Path"
      className="flex items-center gap-1 min-w-0 w-full text-sm leading-tight"
    >
      {path.length > COMPACT_VISIBLE && (
        <>
          <ActionMenu
            title="Path"
            actions={path.map((crumb, index) => ({
              key: crumbKey(crumb, index),
              label: crumb.label,
              icon: <Folder size={SHEET_ICON_SIZE} />,
              onClick: () => crumb.onClick?.(),
            }))}
            trigger={
              <button
                type="button"
                aria-label="Show full path"
                className="shrink-0 -my-1 py-1.5 px-1 rounded bg-transparent border-none cursor-pointer text-muted active:bg-surface-hover"
              />
            }
            triggerContent="…"
          />
          <Separator />
        </>
      )}
      {path.slice(-COMPACT_VISIBLE).map((crumb, index) => (
        <Fragment key={crumbKey(crumb, index)}>
          {index > 0 && <Separator />}
          <span
            className={
              Array.from(crumb.label).length <= COMPACT_SHORT
                ? 'flex shrink-0 max-w-full'
                : 'flex min-w-0'
            }
          >
            <CrumbLink
              crumb={crumb}
              className="flex min-w-0 max-w-full -my-1 py-1.5"
            >
              <MiddleTruncate text={crumb.label} />
            </CrumbLink>
          </span>
        </Fragment>
      ))}
    </nav>
  )
}
