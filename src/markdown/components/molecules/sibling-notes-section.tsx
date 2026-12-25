import { SidePanelRow } from '@memomori-app/shade/core/components/atoms/side-panel-row'
import { SidePanelSection } from '@memomori-app/shade/core/components/atoms/side-panel-section'
import { sidePanelSectionLabels } from '@memomori-app/shade/markdown/state/domain/side-panels'
import { routerLinkClick } from '@memomori-app/shade/core/utils/router-link'
import { getLinkDisplayName } from '@memomori-app/shade/core/utils/path'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

export function SiblingNotesSection({
  paths,
  activePath,
  hrefFor,
  onOpen,
}: {
  paths: readonly string[]
  activePath: string
  hrefFor: (path: string) => string
  onOpen: (path: string) => void
}) {
  if (!paths.some((path) => path !== activePath)) return null

  return (
    <SidePanelSection
      title={sidePanelSectionLabels.siblings}
      count={String(paths.length)}
    >
      <Stack gap={0.5}>
        {paths.map((path) => (
          <SidePanelRow
            key={path}
            href={hrefFor(path)}
            title={path}
            aria-current={path === activePath ? 'page' : undefined}
            onClick={routerLinkClick(() => onOpen(path))}
          >
            <span className="block truncate font-medium">
              {getLinkDisplayName(path)}
            </span>
          </SidePanelRow>
        ))}
      </Stack>
    </SidePanelSection>
  )
}
