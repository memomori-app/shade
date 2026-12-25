import type { AnchorHTMLAttributes, ComponentProps } from 'react'
import { clsx } from 'clsx'

export function SidePanelRow({
  dense = false,
  href,
  ...props
}: Omit<AnchorHTMLAttributes<HTMLElement>, 'className' | 'type'> & {
  dense?: boolean
}) {
  const shared = {
    ...props,
    className: clsx(
      'block w-full rounded-2xl px-3 text-sm text-left no-underline cursor-pointer text-secondary hover:bg-surface-active/60 aria-[current]:bg-surface-active/80 aria-[current]:text-foreground',
      dense ? 'py-1.5' : 'py-2',
    ),
  }

  if (href !== undefined) return <a href={href} {...shared} />
  return <button type="button" {...shared} />
}

export function SidePanelMore(
  props: Omit<ComponentProps<'button'>, 'className' | 'style'>,
) {
  return (
    <button
      type="button"
      {...props}
      className="flex w-full items-center gap-1.5 rounded-2xl px-3 py-1.5 text-left text-xs text-muted cursor-pointer hover:bg-surface-active/60 hover:text-foreground disabled:cursor-default disabled:hover:bg-transparent"
    />
  )
}
