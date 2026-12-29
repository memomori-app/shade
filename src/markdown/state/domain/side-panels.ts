import {
  sidePanelSections,
  type SidePanels,
  type SidePanelSectionId,
} from '@memomori-app/shade/markdown/state/domain/types'
import { isRecord } from '@memomori-app/shade/core/utils/is-record'

export const defaultSidePanels: SidePanels = {
  outline: true,
  siblings: true,
  metadata: false,
  links: false,
  backlinks: false,
  externalLinks: false,
}

export const sidePanelSectionLabels: Record<SidePanelSectionId, string> = {
  outline: 'On this page',
  siblings: 'Also here',
  metadata: 'Metadata',
  links: 'Internal links',
  backlinks: 'Linked from',
  externalLinks: 'External links',
}

export function normalizeSidePanels(value: unknown): SidePanels {
  const stored = isRecord(value) ? value : {}
  const panels = { ...defaultSidePanels }
  for (const id of sidePanelSections) {
    const shown = stored[id]
    if (typeof shown === 'boolean') panels[id] = shown
  }
  return panels
}

export function sameSidePanels(a: SidePanels, b: SidePanels) {
  return sidePanelSections.every((id) => a[id] === b[id])
}
