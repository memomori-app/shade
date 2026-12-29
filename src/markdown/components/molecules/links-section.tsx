import { clsx } from 'clsx'
import { SidePanelRow } from '@memomori-app/shade/core/components/atoms/side-panel-row'
import { SidePanelSection } from '@memomori-app/shade/core/components/atoms/side-panel-section'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

export type SectionLink = {
  id: string
  label: string
  problem?: 'broken' | 'ambiguous'
}

export function LinksSection<Link extends SectionLink>({
  title,
  links,
  onNavigate,
}: {
  title: string
  links: readonly Link[]
  onNavigate: (link: Link) => void
}) {
  if (links.length === 0) return null

  return (
    <SidePanelSection title={title}>
      <Stack gap={0.5}>
        {links.map((link) => (
          <SidePanelRow key={link.id} onClick={() => onNavigate(link)}>
            <span
              className={clsx(
                'block truncate font-medium',
                link.problem === 'broken' && 'text-wiki-broken',
                link.problem === 'ambiguous' && 'text-wiki-ambiguous',
              )}
            >
              {link.label}
            </span>
          </SidePanelRow>
        ))}
      </Stack>
    </SidePanelSection>
  )
}
