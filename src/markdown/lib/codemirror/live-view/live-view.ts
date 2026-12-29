import { Prec, type Extension } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { blockPairs } from '@memomori-app/shade/markdown/lib/codemirror/live-view/block-pairs'
import {
  blockClicks,
  blockKeys,
  drawnBlockField,
  parseWhenIdle,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/blocks'
import {
  drawingRound,
  type DrawSource,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import {
  inlineDecorations,
  LINK_ATTR,
  LINK_CLASS,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/inline'
import { footnoteOpener } from '@memomori-app/shade/markdown/lib/codemirror/live-view/references'
import { revealTracking } from '@memomori-app/shade/markdown/lib/codemirror/live-view/reveal'
import { liveTheme } from '@memomori-app/shade/markdown/lib/codemirror/live-view/theme'

export type OpenLink = (source: string, event: MouseEvent) => void

function linkOpener(openLink: OpenLink) {
  const linkAt = (event: MouseEvent) =>
    event.button === 0 && !event.altKey && event.target instanceof Element
      ? (event.target
          .closest(`.${LINK_CLASS}[${LINK_ATTR}]`)
          ?.getAttribute(LINK_ATTR) ?? null)
      : null

  return EditorView.domEventHandlers({
    mousedown: (event) => linkAt(event) !== null,
    click(event) {
      const source = linkAt(event)
      if (source === null) return false
      openLink(source, event)
      return true
    },
  })
}

export function liveView({
  draw,
  openLink,
  fences = ['mermaid'],
  focused = false,
}: {
  draw: DrawSource
  openLink: OpenLink
  fences?: readonly string[]
  focused?: boolean
}): Extension {
  const blocks = drawnBlockField(draw, new Set(fences))
  return [
    Prec.highest([linkOpener(openLink), blockClicks(blocks)]),
    revealTracking(focused),
    drawingRound,
    blocks,
    parseWhenIdle(blocks),
    footnoteOpener((state) => state.field(blocks).references),
    Prec.high([blockKeys(blocks), blockPairs(blocks)]),
    Prec.highest(inlineDecorations(blocks, draw)),
    Prec.highest(liveTheme),
    EditorView.lineWrapping,
  ]
}
