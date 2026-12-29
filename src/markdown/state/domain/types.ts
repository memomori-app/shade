export const modes = ['editor', 'split', 'preview', 'source', 'live'] as const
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
export type SidePanels = Record<SidePanelSectionId, boolean>

export type BacklinkKind = 'embed' | 'image' | 'link'

export type BacklinkContext = { before: string; link: string; after: string }

export type Backlink = {
  id: string
  path: string
  kinds: BacklinkKind[]
  context: BacklinkContext | null
}
