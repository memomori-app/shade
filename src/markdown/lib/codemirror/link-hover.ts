import { syntaxTree } from '@codemirror/language'
import type { Line } from '@codemirror/state'
import { EditorView, ViewPlugin, type ViewUpdate } from '@codemirror/view'

export const LINK_HOVER_EVENTS = {
  enter: 'shade-link-hover-enter',
  leave: 'shade-link-hover-leave',
  close: 'shade-link-hover-close',
} as const

export type VirtualAnchor = {
  getBoundingClientRect: () => DOMRect
  contextElement?: Element
}

export type LinkHoverTarget<Target> = Target & {
  key: unknown
  anchor: Element | VirtualAnchor
  live: () => boolean
}

export type FoundLink<Target> = {
  from: number
  to: number
  name: string
  target: Target
}

const CODE_NODES = new Set([
  'InlineCode',
  'FencedCode',
  'CodeBlock',
  'CodeText',
  'HTMLBlock',
  'CommentBlock',
])

function charUnder(
  view: EditorView,
  line: Line,
  pos: number,
  x: number,
  y: number,
): number | null {
  for (const at of [pos - 1, pos]) {
    if (at < line.from || at >= line.to) continue
    const before = view.coordsAtPos(at, 1)
    const after = view.coordsAtPos(at + 1, -1)
    if (!before || !after || before.top !== after.top) continue
    const left = Math.min(before.left, after.left)
    const right = Math.max(before.left, after.left)
    if (x >= left && x <= right && y >= before.top && y <= before.bottom)
      return at
  }
  return null
}

function insideCode(view: EditorView, at: number): boolean {
  const inner = syntaxTree(view.state).resolveInner(at, 1)
  for (let node: typeof inner | null = inner; node; node = node.parent) {
    if (CODE_NODES.has(node.name)) return true
  }
  return false
}

function linkAnchor(
  view: EditorView,
  from: number,
  to: number,
  at: number,
): VirtualAnchor {
  return {
    contextElement: view.scrollDOM,
    getBoundingClientRect() {
      const start = view.coordsAtPos(from, 1)
      const end = view.coordsAtPos(to, -1)
      if (start && end && start.top === end.top)
        return new DOMRect(
          start.left,
          start.top,
          end.right - start.left,
          start.bottom - start.top,
        )
      const char = view.coordsAtPos(at, 1)
      return char
        ? new DOMRect(char.left, char.top, 0, char.bottom - char.top)
        : new DOMRect()
    },
  }
}

export function linkHover<Target extends object>(
  linkAt: (text: string, column: number) => FoundLink<Target> | null,
) {
  function targetAt(
    view: EditorView,
    event: PointerEvent,
  ): LinkHoverTarget<Target> | null {
    const pos = view.posAtCoords({ x: event.clientX, y: event.clientY })
    if (pos === null) return null
    const line = view.state.doc.lineAt(pos)
    const at = charUnder(view, line, pos, event.clientX, event.clientY)
    if (at === null || insideCode(view, at)) return null
    const hit = linkAt(line.text, at - line.from)
    if (!hit) return null
    const from = line.from + hit.from
    const to = line.from + hit.to
    return {
      ...hit.target,
      key: `${from}:${to}:${hit.name}`,
      anchor: linkAnchor(view, from, to, at),
      live: () => view.dom.isConnected,
    }
  }

  return ViewPlugin.fromClass(
    class {
      current: unknown = null

      constructor(readonly view: EditorView) {}

      emit(type: string, detail?: LinkHoverTarget<Target>) {
        this.view.dom.dispatchEvent(
          new CustomEvent(type, { bubbles: true, detail }),
        )
      }

      leave() {
        if (this.current === null) return
        this.current = null
        this.emit(LINK_HOVER_EVENTS.leave)
      }

      close() {
        this.current = null
        this.emit(LINK_HOVER_EVENTS.close)
      }

      update(update: ViewUpdate) {
        if (update.docChanged) this.close()
      }
    },
    {
      eventHandlers: {
        pointermove(event, view) {
          if (event.pointerType === 'touch' || event.buttons !== 0) {
            this.leave()
            return
          }
          const target = targetAt(view, event)
          if (!target) {
            this.leave()
            return
          }
          if (target.key === this.current) return
          this.current = target.key
          this.emit(LINK_HOVER_EVENTS.enter, target)
        },
        pointerleave() {
          this.leave()
        },
        pointerdown() {
          this.close()
        },
      },
    },
  )
}
