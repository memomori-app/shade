export type BacklinkKind = 'embed' | 'image' | 'link'

export type BacklinkContext = { before: string; link: string; after: string }

export type Backlink = {
  id: string
  path: string
  kinds: BacklinkKind[]
  context: BacklinkContext | null
}
