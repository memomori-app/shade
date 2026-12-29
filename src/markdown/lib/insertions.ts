import type { EditorView } from '@codemirror/view'
import {
  ExternalLink,
  Image,
  Layers2,
  Link,
  type LucideIcon,
} from 'lucide-react'
import { insertInline } from '@memomori-app/shade/markdown/lib/codemirror/insert-markdown'

export type Tool = {
  label: string
  Icon: LucideIcon
  run: (view: EditorView) => void
}

const around = (before: string, after: string) => (view: EditorView) =>
  insertInline(view, before, after)

export const insertions = {
  link: { label: 'Link', Icon: ExternalLink, run: around('[', '](url)') },
  image: { label: 'Image / Video', Icon: Image, run: around('![', '](url)') },
  wikilink: { label: 'Wikilink', Icon: Link, run: around('[[', ']]') },
  embed: { label: 'Embed', Icon: Layers2, run: around('![[', ']]') },
} satisfies Record<string, Tool>
