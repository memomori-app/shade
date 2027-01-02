import { Prec, type Extension } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import type { Containers } from '@memomori-app/charon/containers'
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
import { linkBar } from '@memomori-app/shade/markdown/lib/codemirror/live-view/link-bar'
import { embedBar } from '@memomori-app/shade/markdown/lib/codemirror/live-view/embed-bar'
import { codeBar } from '@memomori-app/shade/markdown/lib/codemirror/live-view/code-bar'
import { tableControls } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-controls'
import { cellSelection } from '@memomori-app/shade/markdown/lib/codemirror/live-view/cell-selection'
import { tableGrid } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-grid'
import { writtenClipboard } from '@memomori-app/shade/markdown/lib/codemirror/live-view/written-clipboard'
import { writtenKeys } from '@memomori-app/shade/markdown/lib/codemirror/live-view/written-keys'
import { layoutGuard } from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-guard'
import { layoutKeys } from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-keys'
import {
  layoutBar,
  type OpenLayoutMenu,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-bar'
import { layoutView } from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-view'
import { layoutContainers } from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-model'
import { layoutTheme } from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-theme'
import { liveTheme } from '@memomori-app/shade/markdown/lib/codemirror/live-view/theme'

export type { LayoutMenuRequest } from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-bar'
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
  openLayoutMenu,
  formatDate,
  fences = ['mermaid'],
  containers,
  embedSource = 'caret',
  focused = false,
}: {
  draw: DrawSource
  openLink: OpenLink
  openProperty?: OpenProperty
  openLayoutMenu?: OpenLayoutMenu
  formatDate?: FormatDate
  fences?: readonly string[]
  containers?: Containers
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
    layoutContainers.of(containers),
    blocks,
    layoutView(draw),
    embedControls(blocks),
    tableGrid(),
    cellSelection,
    embedBar(blocks, openLink),
    linkBar(openLink),
    tableControls,
    codeBar,
    layoutBar(openLayoutMenu),
    parseWhenIdle(blocks),
    footnoteOpener((state) => state.field(blocks).references),
    Prec.highest(writtenKeys(blocks)),
    Prec.high([layoutKeys, blockKeys(blocks), blockPairs(blocks)]),
    writtenClipboard,
    layoutGuard,
    Prec.highest(inlineDecorations(blocks, draw, formatDate)),
    Prec.highest([liveTheme, layoutTheme]),
    EditorView.lineWrapping,
  ]
}
