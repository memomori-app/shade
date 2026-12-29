import {
  ExternalLink,
  Image,
  Layers2,
  Link,
  type LucideIcon,
} from 'lucide-react'

type Insertion = {
  label: string
  Icon: LucideIcon
  before: string
  after: string
}

export const insertions = {
  link: { label: 'Link', Icon: ExternalLink, before: '[', after: '](url)' },
  image: {
    label: 'Image / Video',
    Icon: Image,
    before: '![',
    after: '](url)',
  },
  wikilink: { label: 'Wikilink', Icon: Link, before: '[[', after: ']]' },
  embed: { label: 'Embed', Icon: Layers2, before: '![[', after: ']]' },
} satisfies Record<string, Insertion>
