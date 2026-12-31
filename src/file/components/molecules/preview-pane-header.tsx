import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { getBaseName } from '@memomori-app/shade/core/utils/path'
import { routerLinkClick } from '@memomori-app/shade/core/utils/router-link'

export type PreviewLink = {
  label: string
  href: string
  icon: ReactNode
  onClick?: () => void
}

export function PreviewPaneHeader({
  fileName,
  onClose,
  links = [],
}: {
  fileName: string
  onClose: () => void
  links?: PreviewLink[]
}) {
  return (
    <div className="flex h-13 shrink-0 items-center gap-1 pr-3 pl-4">
      <h2 className="flex-1 min-w-0 truncate text-base font-semibold">
        {getBaseName(fileName)}
      </h2>
      {links.map((link) => (
        <IconButton
          key={link.label}
          size="toolbar"
          label={link.label}
          title={link.label}
          href={link.href}
          onClick={link.onClick && routerLinkClick(link.onClick)}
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
