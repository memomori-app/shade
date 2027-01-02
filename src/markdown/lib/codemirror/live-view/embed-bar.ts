import { Prec, type EditorState } from '@codemirror/state'
import type { EditorView } from '@codemirror/view'
import { Trash2 } from 'lucide-react'
import { EMBED_LINE_RE } from '@memomori-app/charon/syntax'
import { parseWikiTarget } from '@memomori-app/charon/wiki-target'
import {
  getExtension,
  IMAGE_EXTENSIONS,
  MODEL_EXTENSIONS,
  VIDEO_EXTENSIONS,
} from '@memomori-app/shade/core/utils/path'
import {
  boxAt,
  editorBar,
} from '@memomori-app/shade/markdown/lib/codemirror/editor-bars'
import type { BlockField } from '@memomori-app/shade/markdown/lib/codemirror/live-view/blocks'
import { BLOCK_CLASS } from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import type { Span } from '@memomori-app/shade/markdown/lib/codemirror/live-view/reveal'

const SIZES: readonly (readonly [label: string, width: number | null])[] = [
  ['Small', 300],
  ['Medium', 500],
  ['Full', null],
]
const VISUALS = new Set([
  ...IMAGE_EXTENSIONS,
  ...VIDEO_EXTENSIONS,
  ...MODEL_EXTENSIONS,
  '.excalidraw',
  '.geojson',
  '.gpx',
])
const IMAGE_RE =
  /^(!\[[^\]]*\]\(\S*?(?:\s+(?:"[^"]*"|'[^']*'))?\))(?:\{([^{}]*)\})?$/
const SIZE_RE = /(?:^|\s+)(?:width|height)=(?:"[^"]*"|'[^']*'|\S+)/g
const WIDTH_RE = /(?:^|\s)width=["']?(\d+)(?:px)?["']?(?=\s|$)/
const MIN_DRAWN_WIDTH = 40

type Written = {
  link: string | null
  width: number | null
  isVisual: boolean
  hasCaption: boolean
  resized: (width: number | null) => string
}
type Embed = Written & Span

function readEmbed(text: string): Written | null {
  const inner = EMBED_LINE_RE.exec(text)?.[1]
  const target = inner?.split('|', 1)[0]
  if (inner && target) {
    const { path, size, display } = parseWikiTarget(inner)
    const extension = getExtension(path).toLowerCase()
    return {
      link: IMAGE_EXTENSIONS.has(extension) ? null : `[[${target}]]`,
      width: size?.width ?? null,
      isVisual: VISUALS.has(extension),
      hasCaption: display !== null && !size,
      resized: (width) => `![[${target}${width ? `|${width}` : ''}]]`,
    }
  }
  const image = IMAGE_RE.exec(text)
  if (!image) return null
  const [, source = '', attributes = ''] = image
  return {
    link: null,
    width: Number(WIDTH_RE.exec(attributes)?.[1]) || null,
    isVisual: true,
    hasCaption: false,
    resized(width) {
      const kept = attributes.replace(SIZE_RE, '').trim()
      const next = [kept, width && `width=${width}`].filter(Boolean).join(' ')
      return next ? `${source}{${next}}` : source
    },
  }
}

function embedIn(state: EditorState, field: BlockField): Embed | null {
  const { main, ranges } = state.selection
  if (ranges.length > 1) return null
  const block = state
    .field(field)
    .shown.find(
      ({ kind, from, to }) =>
        kind === 'image' && from <= main.from && main.to <= to,
    )
  if (!block) return null
  const text = state.sliceDoc(block.from, block.to)
  const written = readEmbed(text.trim())
  return (
    written && {
      ...written,
      from: block.from + text.length - text.trimStart().length,
      to: block.from + text.trimEnd().length,
    }
  )
}

function drawnBlock(view: EditorView, { from, to }: Span) {
  for (const el of view.contentDOM.querySelectorAll(`.${BLOCK_CLASS}`)) {
    const pos = view.posAtDOM(el)
    if (pos >= from && pos <= to) return el
  }
  return null
}

function drawnBox(block: Element) {
  for (const el of block.querySelectorAll('img, video, iframe, svg, canvas')) {
    const box = el.getBoundingClientRect()
    if (box.width > MIN_DRAWN_WIDTH) return box
  }
  return block.getBoundingClientRect()
}

function rewrite(view: EditorView, { from, to }: Span, insert: string) {
  view.dispatch({
    changes: { from, to, insert },
    selection: { anchor: from + insert.length },
    userEvent: insert ? 'input' : 'delete',
  })
  view.focus()
}

export const embedBar = (
  field: BlockField,
  openLink: (source: string, event: MouseEvent) => void,
) =>
  Prec.high(
    editorBar<Embed>({
      label: 'Embed',
      find: (state) => embedIn(state, field),
      groups: [
        {
          isHidden: ({ link }) => !link,
          items: [
            {
              label: 'Open',
              run: (_view, event, { link }) => link && openLink(link, event),
            },
          ],
        },
        {
          isHidden: ({ hasCaption }) => hasCaption,
          items: SIZES.map(([label, size]) => ({
            label,
            run: (view, _event, embed) =>
              rewrite(view, embed, embed.resized(size)),
            isPressed: ({ width }) => width === size,
          })),
        },
        {
          items: [
            {
              label: 'Delete embed',
              Icon: Trash2,
              run: (view, _event, embed) => rewrite(view, embed, ''),
            },
          ],
        },
      ],
      place(view, embed) {
        const block = drawnBlock(view, embed)
        if (block && embed.isVisual) return { box: drawnBox(block), over: true }
        const line = boxAt(view, embed.from, embed.to)
        if (!block) return line && { box: line }
        const box = block.getBoundingClientRect()
        const { left, right, bottom } = box
        const top = Math.min(line?.top ?? box.top, box.top)
        return { box: { top, bottom, left, right }, line: line ?? box }
      },
    }),
  )
