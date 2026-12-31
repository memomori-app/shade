import { Fragment, type ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { usePrefetchIntent } from '@memomori-app/shade/core/hooks/use-prefetch-intent'
import { routerLinkClick } from '@memomori-app/shade/core/utils/router-link'

export type Crumb = {
  label: string
  directory?: string
  href?: string
  onClick?: () => void
  onPrefetch?: () => void
}

export const crumbKey = (crumb: Crumb, index: number) =>
  `${index}:${crumb.label}`

export const crumbLink = ({ href, onClick }: Crumb) => ({
  href,
  onClick: onClick && routerLinkClick(onClick),
})

function Separator() {
  return <ChevronRight size={14} className="shrink-0 text-faint" />
}

function CrumbLink({ crumb, children }: { crumb: Crumb; children: ReactNode }) {
  const { directory, href, onClick, onPrefetch } = crumb
  const props = {
    ...usePrefetchIntent(onPrefetch),
    'data-drop-directory': directory,
    'data-drop-open': directory === undefined ? undefined : '',
    className:
      'shrink-0 whitespace-nowrap no-underline cursor-pointer text-muted hover:text-foreground pointer-coarse:-my-2.5 pointer-coarse:py-2.5',
    children,
  }

  if (href) return <a {...crumbLink(crumb)} {...props} />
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
      className="flex items-center gap-1 min-w-0 -m-1 p-1 overflow-x-auto whitespace-nowrap pointer-coarse:-my-2.5 pointer-coarse:py-2.5"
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
