import type { ComponentProps } from 'react'
import { clsx } from 'clsx'
import { newTabProps } from '@memomori-app/shade/core/utils/new-tab'

export function TextLink({
  href,
  inline = false,
  newTab = false,
  ...props
}: Omit<ComponentProps<'a'>, 'className' | 'style' | 'type'> & {
  inline?: boolean
  newTab?: boolean
}) {
  const shared = {
    ...props,
    className: clsx(
      'w-fit cursor-pointer underline underline-offset-4 transition-colors hover:text-foreground',
      !inline && 'text-sm text-muted',
    ),
  }

  if (href === undefined)
    return <button type="button" {...(shared as ComponentProps<'button'>)} />
  return <a href={href} {...(newTab && newTabProps)} {...shared} />
}
