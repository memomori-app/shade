import { Prec, type EditorState } from '@codemirror/state'
import type { EditorView } from '@codemirror/view'
import { Trash2 } from 'lucide-react'
import { parseWikiTarget } from '@memomori-app/charon/wiki-target'
import {
  getExtension,
  IMAGE_EXTENSIONS,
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
const FILMS = ['.mp4', '.mov', '.webm', '.mkv', '.avi', '.m4v', '.ogv']
const VISUALS = new Set([
  ...IMAGE_EXTENSIONS,
  ...FILMS,
  '.excalidraw',
  '.geojson',
])
const EMBED_RE = /^!\[\[([^\]|]+)(\|[^\]]*)?\]\]$/
const IMAGE_RE =
  /^(!\[[^\]]*\]\(\S*?(?:\s+(?:"[^"]*"|'[^']*'))?\))(?:\{([^{}]*)\})?$/
const SIZE_RE = /(?:^|\s+)(?:width|height)=(?:"[^"]*"|'[^']*'|\S+)/g
const WIDTH_RE = /(?:^|\s)width=["']?(\d+)(?:px)?["']?(?=\s|$)/
const MIN_DRAWN_WIDTH = 40

type Written = {
  link: string | null
  width: number | null
  isVisual: boolean
  resized: (width: number | null) => string
}
type Embed = Written & Span

function readEmbed(text: string): Written | null {
  const embed = EMBED_RE.exec(text)
  if (embed) {
    const [, target = '', size = ''] = embed
    const extension = getExtension(parseWikiTarget(target).path).toLowerCase()
    return {
      link: IMAGE_EXTENSIONS.has(extension) ? null : `[[${target}]]`,
      width: parseWikiTarget(target + size).size?.width ?? null,
      isVisual: VISUALS.has(extension),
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
  const drawn = [...block.querySelectorAll('img, video, iframe, svg, canvas')]
    .map((el) => el.getBoundingClientRect())
    .find(({ width }) => width > MIN_DRAWN_WIDTH)
  return drawn ?? block.getBoundingClientRect()
}

export function embedBar(
  field: BlockField,
  openLink: (source: string, event: MouseEvent) => void,
) {
  const rewrite = (view: EditorView, edit: (embed: Embed) => string) => {
    const embed = embedIn(view.state, field)
    if (!embed) return
    const { from, to } = embed
    const insert = edit(embed)
    view.dispatch({
      changes: { from, to, insert },
      selection: { anchor: from + insert.length },
      userEvent: insert ? 'input' : 'delete',
    })
    view.focus()
  }
  return Prec.high(
    editorBar<Embed>({
      label: 'Embed',
      find: (state) => embedIn(state, field),
      build(group) {
        const open = group([
          {
            label: 'Open',
            run({ state }, event) {
              const link = embedIn(state, field)?.link
              if (link) openLink(link, event)
            },
          },
        ])
        const sizes = group(
          SIZES.map(([label, width]) => ({
            label,
            run: (view) => rewrite(view, ({ resized }) => resized(width)),
          })),
        )
        group([
          {
            label: 'Delete embed',
            Icon: Trash2,
            run: (view) => rewrite(view, () => ''),
          },
        ])
        return ({ link, width }) => {
          open.el.style.display = link ? '' : 'none'
          sizes.buttons.forEach((button, index) =>
            button.setAttribute(
              'aria-pressed',
              String(SIZES[index]![1] === width),
            ),
          )
        }
      },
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
}
