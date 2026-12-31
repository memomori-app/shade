import { refLabel } from '@memomori-app/charon/wiki-target'
import { getLinkDisplayName } from '@memomori-app/shade/core/utils/path'

const WIKI_LINK = /!?\[\[([^[\]\n]+)\]\]/g
const MARKDOWN_LINK =
  /!?\[([^\]\n]*)\]\(\s*(?:<([^<>\n]*)>|([^()\s]*))[^)\n]*\)/g
const LAYOUT_LINE = /^[ \t>]*:{3,}.*$/gm
const EMPHASIS = /\*\*|__|~~|`/g

export function readableSnippet(text: string): string {
  return text
    .replace(LAYOUT_LINE, '')
    .replace(WIKI_LINK, (_match, raw: string) => refLabel(raw))
    .replace(
      MARKDOWN_LINK,
      (_match, label: string, angled?: string, bare?: string) =>
        label.trim() || getLinkDisplayName(angled ?? bare ?? ''),
    )
    .replace(EMPHASIS, '')
}
