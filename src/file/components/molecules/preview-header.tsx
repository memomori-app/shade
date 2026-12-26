import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { FileName } from '@memomori-app/shade/file/components/atoms/file-name'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { routerLinkClick } from '@memomori-app/shade/core/utils/router-link'

export type PreviewLink = {
  label: string
  href: string
  icon: ReactNode
  onClick?: () => void
}

export function PreviewHeader({
  fileName,
  onClose,
  links = [],
}: {
  fileName: string
  onClose: () => void
  links?: PreviewLink[]
}) {
  return (
    <div className="flex items-center gap-3 px-3 py-2 border-b border-line">
      {links.length > 0 && (
        <div className="flex shrink-0 items-center gap-1.5">
          {links.map((link) => (
            <Button
              key={link.label}
              variant="outline"
              size="sm"
              href={link.href}
              onClick={link.onClick && routerLinkClick(link.onClick)}
              icon={link.icon}
            >
              {link.label}
            </Button>
          ))}
        </div>
      )}
      <h2 className="flex-1 min-w-0 text-sm font-semibold overflow-hidden text-ellipsis whitespace-nowrap text-center flex items-center justify-center gap-2">
        <FileName fileName={fileName} />
      </h2>
      <IconButton label="Close preview" onClick={onClose}>
        <X />
      </IconButton>
    </div>
  )
}
