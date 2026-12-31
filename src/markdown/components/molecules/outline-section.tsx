import { clsx } from 'clsx'
import type { TocEntry } from '@memomori-app/charon/toc'
import { SidePanelRow } from '@memomori-app/shade/core/components/atoms/side-panel-row'
import { SidePanelSection } from '@memomori-app/shade/core/components/atoms/side-panel-section'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

type TocItem = Pick<TocEntry, 'level' | 'text' | 'id'>

export function OutlineSection<Entry extends TocItem>({
  title,
  entries,
  activeIndex,
  onNavigate,
}: {
  title: string
  entries: Entry[]
  activeIndex: number
  onNavigate: (entry: Entry, index: number) => void
}) {
  if (entries.length === 0) return null

  return (
    <SidePanelSection title={title}>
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
