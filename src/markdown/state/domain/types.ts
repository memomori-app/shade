import type { SidePanelSide } from '@memomori-app/shade/core/components/atoms/side-panel'

export const modes = ['editor', 'split', 'preview'] as const
export type ViewMode = (typeof modes)[number]

export const sidePanelSections = [
  'outline',
  'siblings',
  'metadata',
  'links',
  'externalLinks',
  'backlinks',
] as const
export type SidePanelSectionId = (typeof sidePanelSections)[number]
export type SidePanelPlacement = SidePanelSide | 'off'
export type SidePanelLayout = Record<SidePanelSectionId, SidePanelPlacement>

export type BacklinkKind = 'embed' | 'image' | 'link'

export type BacklinkContext = { before: string; link: string; after: string }

export type Backlink = {
  id: string
  path: string
  kinds: BacklinkKind[]
  context: BacklinkContext | null
}
