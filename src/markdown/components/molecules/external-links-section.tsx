import { ExternalLink } from 'lucide-react'
import { SidePanelRow } from '@memomori-app/shade/core/components/atoms/side-panel-row'
import { SidePanelSection } from '@memomori-app/shade/core/components/atoms/side-panel-section'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

export type WebLink = { href: string; label: string }

export function ExternalLinksSection<Link extends WebLink>({
  title,
  links,
  onNavigate,
}: {
  title: string
  links: readonly Link[]
  onNavigate?: (link: Link) => void
}) {
  if (links.length === 0) return null

  return (
    <SidePanelSection title={title}>
      <Stack gap={0.5}>
        {links.map((link) => {
          const leavesApp = !onNavigate
          return (
            <SidePanelRow
              key={link.href}
              {...(leavesApp
                ? {
                    href: link.href,
                    target: '_blank',
                    rel: 'noopener noreferrer',
                  }
                : { onClick: () => onNavigate(link) })}
            >
              <span className="flex items-center gap-1 font-medium">
                <span className="truncate">{link.label}</span>
                {leavesApp && (
                  <ExternalLink aria-hidden className="size-3 shrink-0" />
                )}
              </span>
            </SidePanelRow>
          )
        })}
      </Stack>
    </SidePanelSection>
  )
}
