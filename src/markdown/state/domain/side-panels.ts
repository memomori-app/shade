import {
  sidePanelSections,
  type SidePanelLayout,
  type SidePanelPlacement,
  type SidePanelSectionId,
} from '@memomori-app/shade/markdown/state/domain/types'
import type { SidePanelSide } from '@memomori-app/shade/core/components/atoms/side-panel'
import { isRecord } from '@memomori-app/shade/core/utils/is-record'

export const defaultSidePanels: SidePanelLayout = {
  outline: 'right',
  siblings: 'left',
  metadata: 'off',
  links: 'off',
  backlinks: 'off',
  externalLinks: 'off',
}

export const sidePanelSectionLabels: Record<SidePanelSectionId, string> = {
  outline: 'On this page',
  siblings: 'Also here',
  metadata: 'Metadata',
  links: 'Internal links',
  backlinks: 'Linked from',
  externalLinks: 'External links',
}

function isPlacement(value: unknown): value is SidePanelPlacement {
  return value === 'left' || value === 'right' || value === 'off'
}

export function normalizeSidePanels(value: unknown): SidePanelLayout {
  const stored = isRecord(value) ? value : {}
  const layout = { ...defaultSidePanels }
  for (const id of sidePanelSections) {
    const placement = stored[id]
    if (isPlacement(placement)) layout[id] = placement
  }
  return layout
}

export function sameSidePanels(a: SidePanelLayout, b: SidePanelLayout) {
  return sidePanelSections.every((id) => a[id] === b[id])
}

export function placeSection(
  layout: SidePanelLayout,
  section: SidePanelSectionId,
  placement: SidePanelPlacement,
): SidePanelLayout {
  return { ...layout, [section]: placement }
}

export function sectionsOn(
  layout: SidePanelLayout,
  side: SidePanelSide,
): SidePanelSectionId[] {
  return sidePanelSections.filter((id) => layout[id] === side)
}
