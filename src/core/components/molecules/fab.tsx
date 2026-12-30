import type { MouseEventHandler, ReactNode } from 'react'
import { clsx } from 'clsx'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'
import { useScrollDirectionVisibility } from '@memomori-app/shade/core/hooks/use-scroll-direction-visibility'

export const fabClearanceClass =
  '[--fab-clearance:5.5rem] [--page-end:0px] scroll-pb-(--fab-clearance)'

export function FabAnchor({
  children,
  pinned = false,
}: {
  children: ReactNode
  pinned?: boolean
}) {
  const visible = useScrollDirectionVisibility(pinned)

  return (
    <div className="sticky bottom-0 z-floating h-0 pointer-events-none">
      <div
        className={`absolute bottom-[env(safe-area-inset-bottom)] lg:bottom-0 right-0 p-4 lg:p-6 flex justify-end transition-[opacity,visibility] duration-200 ${visible ? 'opacity-100 visible' : 'opacity-0 invisible'}`}
      >
        {children}
      </div>
    </div>
  )
}

export function FabButton({
  label,
  href,
  expanded,
  pending = false,
  onClick,
  children,
}: {
  label: string
  href?: string
  expanded?: boolean
  pending?: boolean
  onClick?: MouseEventHandler<HTMLElement>
  children: ReactNode
}) {
  const className = clsx(
    'pointer-events-auto flex items-center justify-center size-14 rounded-full bg-primary text-on-primary cursor-pointer border-none shadow-floating [&_svg]:size-5',
    expanded && '-rotate-[135deg]',
  )

  if (href !== undefined)
    return (
      <a href={href} aria-label={label} onClick={onClick} className={className}>
        {children}
      </a>
    )
  return (
    <button
      type="button"
      aria-label={label}
      aria-expanded={expanded}
      disabled={pending}
      onClick={onClick}
      className={className}
    >
      {pending ? <Spinner size={20} /> : children}
    </button>
  )
}
