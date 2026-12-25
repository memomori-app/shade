import { clsx } from 'clsx'
import type { TocEntry } from '@memomori-app/charon/toc'
import { SidePanelRow } from '@memomori-app/shade/core/components/atoms/side-panel-row'
import { SidePanelSection } from '@memomori-app/shade/core/components/atoms/side-panel-section'
import { sidePanelSectionLabels } from '@memomori-app/shade/markdown/state/domain/side-panels'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

type TocItem = Pick<TocEntry, 'level' | 'text' | 'id'>

export function TocSection<Entry extends TocItem>({
  entries,
  activeIndex,
  onNavigate,
}: {
  entries: Entry[]
  activeIndex: number
  onNavigate: (entry: Entry, index: number) => void
}) {
  if (entries.length === 0) return null

  return (
    <SidePanelSection title={sidePanelSectionLabels.outline}>
      <Stack gap={0.5}>
        {entries.map((entry, i) => (
          <SidePanelRow
            key={entry.id}
            aria-current={i === activeIndex ? 'location' : undefined}
            style={{ paddingLeft: `${(entry.level - 1) * 0.75 + 0.75}rem` }}
            onClick={() => onNavigate(entry, i)}
          >
            <span
              className={clsx(
                'block truncate',
                i === activeIndex ? 'font-semibold' : 'font-medium',
              )}
            >
              {entry.text}
            </span>
          </SidePanelRow>
        ))}
      </Stack>
    </SidePanelSection>
  )
}
