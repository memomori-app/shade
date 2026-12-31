import type { ComponentProps, ReactNode } from 'react'
import { X } from 'lucide-react'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { routerLinkClick } from '@memomori-app/shade/core/utils/router-link'
import { PathBarTitle } from '@memomori-app/shade/file/components/molecules/path-bar-title'

export type PreviewLink = {
  label: string
  href?: string
  icon: ReactNode
  onClick?: () => void
}

export function PreviewPaneHeader({
  onClose,
  links = [],
  ...title
}: Omit<ComponentProps<typeof PathBarTitle>, 'heading'> & {
  onClose: () => void
  links?: PreviewLink[]
}) {
  return (
    <div className="flex h-13 shrink-0 items-center gap-1 pr-3 pl-4">
      <div className="flex min-w-0 flex-1 items-center text-base">
        <PathBarTitle {...title} heading />
      </div>
      {links.map((link) => (
        <IconButton
          key={link.label}
          size="toolbar"
          label={link.label}
          title={link.label}
          href={link.href}
          onClick={
            link.href && link.onClick
              ? routerLinkClick(link.onClick)
              : link.onClick
          }
        >
          {link.icon}
        </IconButton>
      ))}
      <IconButton size="toolbar" label="Close preview" onClick={onClose}>
        <X />
      </IconButton>
    </div>
  )
}
