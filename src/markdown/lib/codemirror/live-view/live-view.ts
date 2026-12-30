import { Prec, type Extension } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { blockPairs } from '@memomori-app/shade/markdown/lib/codemirror/live-view/block-pairs'
import {
  blockClicks,
  blockKeys,
  drawnBlockField,
  embedControls,
  parseWhenIdle,
  type EmbedSource,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/blocks'
import {
  drawingRound,
  type DrawSource,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import {
  inlineDecorations,
  LINK_ATTR,
  PROPERTY_ATTR,
  PROPERTY_VALUE_ATTR,
  type FormatDate,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/inline'
import { footnoteOpener } from '@memomori-app/shade/markdown/lib/codemirror/live-view/references'
import { revealTracking } from '@memomori-app/shade/markdown/lib/codemirror/live-view/reveal'
import {
  tableControls,
  type OpenTableMenu,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-controls'
import { cellSelection } from '@memomori-app/shade/markdown/lib/codemirror/live-view/cell-selection'
import { tableGrid } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-grid'
import { liveTheme } from '@memomori-app/shade/markdown/lib/codemirror/live-view/theme'

export type { TableMenuRequest } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-controls'
export type OpenLink = (source: string, event: MouseEvent) => void
export type OpenProperty = (path: string, value: string) => void

const MAIN_BUTTON = 0
const MIDDLE_BUTTON = 1

function clickOpener(
  selector: string,
  open: (el: Element, event: MouseEvent) => void,
  buttons = [MAIN_BUTTON],
) {
  const targetOf = (event: MouseEvent) =>
    buttons.includes(event.button) &&
    !event.altKey &&
    event.target instanceof Element
      ? event.target.closest(selector)
      : null

  const onClick = (event: MouseEvent) => {
    const el = targetOf(event)
    if (!el) return false
    open(el, event)
    return true
  }

  return EditorView.domEventHandlers({
    mousedown: (event) => targetOf(event) !== null,
    click: onClick,
    auxclick: onClick,
  })
}

export const linkOpener = (openLink: OpenLink) =>
  clickOpener(
    `[${LINK_ATTR}]`,
    (el, event) => openLink(el.getAttribute(LINK_ATTR)!, event),
    [MAIN_BUTTON, MIDDLE_BUTTON],
  )

const propertyOpener = (openProperty: OpenProperty) => [
  EditorView.editorAttributes.of({ class: 'cm-live-opens-properties' }),
  clickOpener(`[${PROPERTY_ATTR}]`, (el) =>
    openProperty(
      el.getAttribute(PROPERTY_ATTR)!,
      el.getAttribute(PROPERTY_VALUE_ATTR)!,
    ),
  ),
]

export function liveView({
  draw,
  openLink,
  openProperty,
  openTableMenu,
  formatDate,
  fences = ['mermaid'],
  embedSource = 'caret',
  focused = false,
}: {
  draw: DrawSource
  openLink: OpenLink
  openProperty?: OpenProperty
  openTableMenu?: OpenTableMenu
  formatDate?: FormatDate
  fences?: readonly string[]
  embedSource?: EmbedSource
  focused?: boolean
}): Extension {
  const blocks = drawnBlockField(draw, new Set(fences), embedSource)
  return [
    Prec.highest([
      linkOpener(openLink),
      openProperty ? propertyOpener(openProperty) : [],
      blockClicks(blocks),
    ]),
    revealTracking(focused),
    drawingRound,
    blocks,
    embedControls(blocks),
    tableGrid(),
    cellSelection,
    tableControls(openTableMenu),
    parseWhenIdle(blocks),
    footnoteOpener((state) => state.field(blocks).references),
    Prec.high([blockKeys(blocks), blockPairs(blocks)]),
    Prec.highest(inlineDecorations(blocks, draw, formatDate)),
    Prec.highest(liveTheme),
    EditorView.lineWrapping,
  ]
}
