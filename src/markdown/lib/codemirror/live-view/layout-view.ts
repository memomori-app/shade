import {
  EditorSelection,
  Prec,
  RangeSet,
  StateField,
  type EditorState,
  type Extension,
  type Range,
} from '@codemirror/state'
import {
  BlockWrapper,
  Decoration,
  EditorView,
  ViewPlugin,
  WidgetType,
  type DecorationSet,
  type ViewUpdate,
} from '@codemirror/view'
import {
  LAYOUT_CHANGE,
  layoutControls,
  revealInLayouts,
  type LayoutChange,
  type LayoutControls,
} from '@memomori-app/charon/layout-controls'
import type { UnknownOption } from '@memomori-app/charon/containers'
import { CONTENT_CLASS } from '@memomori-app/charon/syntax'
import {
  drawingRound,
  INTERACTIVE,
  type DrawSource,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/drawn'
import {
  addPart,
  editLayout,
  setOption,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-edits'
import {
  blockOf,
  liveLayouts,
  type Layouts,
  showLayoutSource,
  pauseLayout,
  type ActiveLayout,
  type Layout,
  type LayoutChild,
  type LayoutNode,
  type LayoutPiece,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-model'
import { warningOf } from '@memomori-app/shade/markdown/lib/codemirror/layout-warnings'
import { LayoutSlot } from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-slot'
import {
  holdReveal,
  opensMenu,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/reveal'
import { findAnchorForLine } from '@memomori-app/shade/markdown/lib/scroll-sync'

export type LayoutMenuRequest = { anchor: DOMRect }
export type OpenLayoutMenu = (request: LayoutMenuRequest) => void

const LAYOUT_CLASS = 'cm-live-layout'
const ACTIVE_CLASS = 'cm-live-layout-active'
const FRAME_CLASS = 'cm-live-layout-frame'
const REST_CLASS = 'cm-live-layout-rest'
const TITLE_CLASS = 'cm-live-title'
const EDITED_TITLE = `.${TITLE_CLASS}[contenteditable]`
const TOGGLE = '[data-toggle]'
const OPTION = '[data-option]'
const SLOT_ATTR = 'data-live-slot'
const SETTLED_MS = 160
const TOOLS_GAP = 4
const MAX_FITS = 4
const MAX_LINES = 5000
const IME_KEY = 229

const svg = (path: string) =>
  `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">${path}</svg>`
const PLUS = svg('<path d="M12 5v14M5 12h14"/>')
const OPTIONS = svg(
  '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/>',
)

export const shownOption = ({ before, after }: LayoutNode) =>
  /\bdata-option="([\w-]+)"/.exec(before + after)?.[1]

export const titleOption = (node: LayoutNode) =>
  shownOption(node) ?? (node.block === 'slider' ? 'caption' : 'title')

const optionOf = (words: Element) =>
  words.closest<HTMLElement>(OPTION)?.dataset.option ?? 'title'

function unknownIn(node: LayoutNode): [LayoutNode, UnknownOption][] {
  return [
    ...node.unknown.map((unknown): [LayoutNode, UnknownOption] => [
      node,
      unknown,
    ]),
    ...node.children.flatMap((child) =>
      child.kind === 'node' ? unknownIn(child) : [],
    ),
  ]
}

function shapeOf(child: LayoutChild): unknown {
  if (child.kind === 'piece') return 0
  const { tag, attributes, before, after, children } = child
  return [
    tag,
    attributes.filter(([name]) => name !== 'name'),
    before,
    after,
    children.map(shapeOf),
  ]
}

function element(
  tag: string,
  attributes: LayoutNode['attributes'],
): HTMLElement {
  const el = document.createElement(tag)
  for (const [name, value] of attributes)
    if (name === 'style') el.style.cssText = value
    else el.setAttribute(name, value)
  return el
}

const isShown = (el: Element) => el.checkVisibility()

function isInRow(el: Element, within: Element) {
  for (let at = el.parentElement; at && at !== within; at = at.parentElement) {
    const { display, flexDirection } = getComputedStyle(at)
    if (display.endsWith('flex') && flexDirection.startsWith('row')) return true
  }
  return false
}

class EditedLines {
  constructor(readonly els: readonly HTMLElement[]) {}

  static in(view: EditorView): EditedLines | null {
    const els = view.contentDOM.querySelectorAll<HTMLElement>(
      `.${FRAME_CLASS} > :not(.${LAYOUT_CLASS}, .${REST_CLASS})`,
    )
    return els.length ? new EditedLines([...els]) : null
  }

  get box(): DOMRect {
    const boxes = this.els.map((el) => el.getBoundingClientRect())
    const left = Math.min(...boxes.map((box) => box.left))
    const right = Math.max(...boxes.map((box) => box.right))
    const { top } = boxes[0]!
    return new DOMRect(left, top, right - left, boxes.at(-1)!.bottom - top)
  }

  contains(el: Element) {
    return this.els.some((line) => line.contains(el))
  }

  copy(className: string): HTMLElement {
    const copy = document.createElement('div')
    copy.className = className
    copy.append(...this.els.map((el) => el.cloneNode(true)))
    return copy
  }
}

class LayoutHost {
  readonly el = document.createElement('div')
  readonly drawn = document.createElement('div')
  readonly tools = document.createElement('div')
  readonly warning = document.createElement('button')
  layout!: Layout
  active: ActiveLayout | null = null
  slots: LayoutSlot[] = []
  nodes = new Map<Element, LayoutNode>()
  height = -1
  above = -1
  below = 0
  private shape = ''
  private stage: HTMLElement | null = null
  private controls: LayoutControls | null = null
  private readonly observer: ResizeObserver
  private settle: ReturnType<typeof setTimeout> | undefined
  private showing = 0
  private readonly listening = new AbortController()

  constructor(
    readonly view: EditorView,
    readonly draw: DrawSource,
    openMenu: OpenLayoutMenu | undefined,
  ) {
    this.el.className = LAYOUT_CLASS
    this.el.contentEditable = 'false'
    this.drawn.className = `${CONTENT_CLASS} cm-live-layout-drawn`
    this.tools.className = 'cm-live-layout-tools'
    this.tools.append(
      this.tool('Add', PLUS, () => {
        addPart(view)
        view.focus()
      }),
    )
    if (openMenu)
      this.tools.append(
        this.tool('Layout options', OPTIONS, (button) =>
          openMenu({ anchor: button.getBoundingClientRect() }),
        ),
      )
    this.warning.type = 'button'
    this.warning.className = 'cm-live-layout-warning'
    this.warning.addEventListener('mousedown', (event) =>
      event.preventDefault(),
    )
    this.warning.addEventListener('click', () => this.showUnknown())
    this.el.append(this.drawn)
    this.observer = new ResizeObserver(() => measure(view))
    this.observer.observe(this.drawn)
    const { signal } = this.listening
    const on = <K extends keyof HTMLElementEventMap>(
      type: K,
      run: (event: HTMLElementEventMap[K]) => void,
      capture = false,
    ) => this.drawn.addEventListener(type, run, { signal, capture })
    on('mousedown', (event) => this.press(event), true)
    on('click', (event) => this.click(event), true)
    on('contextmenu', (event) => this.menu(event))
    on('scroll', (event) => this.scrolled(event), true)
    on('toggle', () => measure(view), true)
    this.drawn.addEventListener(
      LAYOUT_CHANGE,
      (event) => this.changed((event as LayoutChange).detail.part),
      { signal },
    )
  }

  private tool(
    label: string,
    html: string,
    run: (button: HTMLElement) => void,
  ) {
    const button = document.createElement('button')
    button.type = 'button'
    button.tabIndex = -1
    button.className = 'cm-live-layout-tool'
    button.setAttribute('aria-label', label)
    button.title = label
    button.innerHTML = html
    button.addEventListener('mousedown', (event) => event.preventDefault())
    button.addEventListener('click', () => run(button))
    return button
  }

  update(layout: Layout, active: ActiveLayout | null, round: number) {
    const { view } = this
    const wasActive = this.active
    const lines = EditedLines.in(view)
    const hole = active ? layout.pieces.indexOf(active.piece) : -1
    for (const slot of this.slots) slot.keep(lines)
    this.layout = layout
    this.active = active
    const shape = JSON.stringify(shapeOf(layout.node))
    if (shape !== this.shape || this.slots.length !== layout.pieces.length) {
      this.shape = shape
      this.rebuild(layout)
    } else this.nameNodes(layout.node)
    layout.pieces.forEach((piece, index) => {
      const slot = this.slots[index]!
      if (index === hole) slot.hold(piece)
      else slot.show(piece, round)
    })
    if (hole >= 0 && wasActive?.piece !== active!.piece)
      this.reveal(active!.piece)
    this.warn()
    this.box.classList.toggle(ACTIVE_CLASS, active !== null)
    if (active) this.box.append(this.tools)
    else {
      this.tools.remove()
      this.el.style.height = ''
    }
  }

  private warn() {
    const { warning, drawn } = this
    const [first] = this.view.state.readOnly ? [] : unknownIn(this.layout.node)
    const message = first ? warningOf(first[1]) : ''
    if (warning.textContent !== message) warning.textContent = message
    if (!first) warning.remove()
    else if (warning.parentElement !== drawn) drawn.prepend(warning)
  }

  private showUnknown() {
    const { view, layout } = this
    const [first] = unknownIn(layout.node)
    if (!first) return
    const [{ openTo }] = first
    view.dispatch({ effects: showLayoutSource.of(layout.id) })
    view.dispatch({ selection: { anchor: openTo }, scrollIntoView: true })
    view.focus()
  }

  get box(): HTMLElement {
    return this.stage ?? this.el
  }

  float() {
    const stage = document.createElement('div')
    stage.className = `${LAYOUT_CLASS} ${ACTIVE_CLASS} cm-live-layout-stage`
    this.stage = stage
    this.moveTo(stage)
    this.view.scrollDOM.append(stage)
  }

  land() {
    const { stage } = this
    if (!stage) return
    this.stage = null
    this.moveTo(this.el)
    stage.remove()
  }

  private moveTo(box: HTMLElement) {
    const scrolled = [...this.nodes.keys()]
      .flatMap((el) => [el, ...el.children])
      .map((el) => [el, el.scrollLeft] as const)
    box.append(this.drawn, this.tools)
    this.showing = Date.now()
    queueMicrotask(() => {
      for (const [el, left] of scrolled) if (left) el.scrollLeft = left
    })
  }

  heightAbove(piece: LayoutPiece, layout: Layout): number {
    const slot = this.slots[layout.pieces.indexOf(piece)]
    if (!slot?.el.isConnected || !isShown(slot.el))
      return Math.max(this.above, 0)
    return (
      slot.el.getBoundingClientRect().top -
      this.drawn.getBoundingClientRect().top
    )
  }

  private nameNodes(root: LayoutNode) {
    const els = [...this.nodes.keys()]
    this.nodes.clear()
    let at = 0
    const name = (node: LayoutNode) => {
      this.nodes.set(els[at++]!, node)
      for (const child of node.children) if (child.kind === 'node') name(child)
    }
    name(root)
  }

  private rebuild(layout: Layout) {
    const old = this.slots
    const free = new Set(old)
    const holding = old.find((slot) => slot.isHole)
    const slots: (LayoutSlot | undefined)[] = layout.pieces.map(
      ({ source }) => {
        const same = [...free].find(
          (slot) => slot !== holding && slot.source === source,
        )
        if (same) free.delete(same)
        return same
      },
    )
    if (old.length === slots.length)
      slots.forEach((slot, index) => {
        if (slot || !free.has(old[index]!)) return
        slots[index] = old[index]
        free.delete(old[index]!)
      })
    this.slots = slots.map((slot) => slot ?? new LayoutSlot(this.draw))
    for (const slot of free) slot.destroy()
    this.nodes.clear()
    let at = 0
    let groups = 0
    const build = (node: LayoutNode): HTMLElement => {
      const el = element(node.tag, node.attributes)
      el.classList.add('cm-live-layout-node')
      this.nodes.set(el, node)
      if (node.block === undefined) el.classList.add('cm-live-layout-block')
      if (node.part === undefined) el.classList.add('cm-live-layout-flow')
      const drawn = document.createElement('template')
      drawn.innerHTML = `${node.before}<i ${SLOT_ATTR}></i>${node.after}`
      for (const words of drawn.content.querySelectorAll(OPTION)) {
        const title = document.createElement('span')
        title.className = TITLE_CLASS
        title.append(...words.childNodes)
        words.append(title)
      }
      el.append(drawn.content)
      const place = el.querySelector(`[${SLOT_ATTR}]`)!
      const group = `live-group-${layout.id}-${groups++}`
      for (const child of node.children) {
        if (child.kind === 'piece') {
          place.before(this.slots[at++]!.el)
          continue
        }
        const part = build(child)
        if (part.hasAttribute('name')) part.setAttribute('name', group)
        place.before(part)
      }
      place.remove()
      return el
    }
    this.drawn.replaceChildren(build(layout.node))
    if (this.controls) this.controls.take()
    else this.controls = layoutControls(this.drawn)
    for (const tab of this.drawn.querySelectorAll('[role="tab"]')) {
      const words = document.createElement('span')
      words.className = TITLE_CLASS
      words.append(...tab.childNodes)
      tab.append(words)
    }
  }

  private reveal(piece: LayoutPiece) {
    if (this.isPieceShown(piece)) return
    const { el } = this.slotAt(piece)!
    this.showing = Date.now()
    for (
      let tab = el.closest('.layout-tab');
      tab;
      tab = tab.parentElement?.closest('.layout-tab') ?? null
    )
      if (tab.hasAttribute('hidden'))
        document.getElementById(tab.getAttribute('aria-labelledby')!)?.click()
    revealInLayouts(el)
  }

  slotAt(piece: LayoutPiece): LayoutSlot | undefined {
    return this.slots[this.layout.pieces.indexOf(piece)]
  }

  private pieceNear(pos: number) {
    return this.layout.pieces.find(({ to, gap }) => !gap && pos <= to)
  }

  uncover(pos: number) {
    const piece = this.pieceNear(pos)
    if (piece) this.reveal(piece)
  }

  boxAt(pos: number): DOMRect | null {
    const piece = this.pieceNear(pos)
    const el = piece && this.slotAt(piece)?.el
    if (!el || !isShown(el)) return null
    const { doc } = this.view.state
    const written = doc.sliceString(piece.from, piece.to)
    const start = piece.from + Math.max(0, written.search(/\S/))
    const line =
      doc.lineAt(Math.max(pos, start)).number - doc.lineAt(start).number
    return (findAnchorForLine(el, line) ?? el).getBoundingClientRect()
  }

  isPieceShown(piece: LayoutPiece): boolean {
    const el = this.slotAt(piece)?.el
    if (!el || !isShown(el)) return false
    const box = el.getBoundingClientRect()
    const within = this.box.getBoundingClientRect()
    const middle = box.left + Math.min(box.width / 2, 20)
    return middle >= within.left - 1 && middle <= within.right + 1
  }

  fit(): boolean {
    const { view, el, drawn, box: holder, active } = this
    if (!holder.isConnected) return false
    const hole = active && this.slotAt(active.piece)
    if (!hole) {
      this.height = el.offsetHeight
      return false
    }
    const { from, to } = active.shown
    const isWhole = view.viewport.from <= from && to <= view.viewport.to
    const lines = isWhole ? EditedLines.in(view) : null
    const rest = view.contentDOM.querySelector<HTMLElement>(`.${REST_CLASS}`)
    const { style } = view.scrollDOM
    const set = (name: string, value: number) => {
      const text = `${value}px`
      if (style.getPropertyValue(name) === text) return false
      style.setProperty(name, text)
      return true
    }
    if (this.stage) this.placeAcross(this.stage)
    let changed = false
    if (lines && isInRow(hole.el, drawn)) hole.mirror(lines)
    for (let i = 0; i < MAX_FITS; i++) {
      const height = lines
        ? lines.box.height
        : view.lineBlockAt(to).bottom - view.lineBlockAt(from).top
      hole.el.style.height = `${height}px`
      const origin = holder.getBoundingClientRect()
      const all = drawn.getBoundingClientRect()
      const box = hole.el.getBoundingClientRect()
      const above = Math.max(0, box.top - origin.top)
      const below = Math.max(0, all.bottom - box.bottom)
      const moved = [
        set('--live-hole-left', box.left - origin.left),
        set('--live-hole-right', origin.right - box.right),
        above !== this.above || el.style.height !== `${above}px`,
        below !== this.below || (rest && rest.style.height !== `${below}px`),
      ]
      this.above = above
      this.below = below
      this.height = all.height
      el.style.height = `${above}px`
      if (rest) rest.style.height = `${below}px`
      changed ||= moved.some(Boolean)
      if (!lines || lines.box.height === height) break
    }
    if (this.stage) {
      const { scrollDOM } = view
      const top =
        view.documentTop +
        view.lineBlockAt(from).top -
        this.above -
        scrollDOM.getBoundingClientRect().top +
        scrollDOM.scrollTop
      this.stage.style.top = `${top}px`
    }
    this.placeTools()
    return changed
  }

  private placeAcross(stage: HTMLElement) {
    const { contentDOM, scrollDOM } = this.view
    const content = contentDOM.getBoundingClientRect()
    const { paddingLeft, paddingRight } = getComputedStyle(contentDOM)
    const left = parseFloat(paddingLeft)
    stage.style.left = `${content.left + left - scrollDOM.getBoundingClientRect().left + scrollDOM.scrollLeft}px`
    stage.style.width = `${content.width - left - parseFloat(paddingRight)}px`
  }

  private placeTools() {
    const at = this.active && blockOf(this.active.piece.parent)
    const block = [...this.nodes].find(([, node]) => node === at)?.[0]
    if (!at || !block) return
    const [add] = this.tools.children
    ;(add as HTMLElement).hidden = at.part === undefined
    const box = block.getBoundingClientRect()
    const origin = this.box.getBoundingClientRect()
    const { scrollDOM } = this.view
    const room =
      box.top - scrollDOM.getBoundingClientRect().top + scrollDOM.scrollTop
    const above = Math.min(room, this.tools.offsetHeight + TOOLS_GAP)
    this.tools.style.top = `${box.top - origin.top - above}px`
    this.tools.style.left = `${box.right - origin.left}px`
  }

  private nearestSlot({ clientX: x, clientY: y, target }: MouseEvent) {
    const within =
      (target as Element).closest('.cm-live-layout-node') ?? this.drawn
    let best: LayoutSlot | undefined
    let distance = Infinity
    for (const slot of this.slots) {
      if (!within.contains(slot.el) || !isShown(slot.el)) continue
      const box = slot.el.getBoundingClientRect()
      const dx = Math.max(box.left - x, 0, x - box.right)
      const dy = Math.max(box.top - y, 0, y - box.bottom)
      const away = Math.hypot(dx, dy)
      if (away < distance) [best, distance] = [slot, away]
    }
    return best
  }

  private press(event: MouseEvent) {
    const { view } = this
    const { target } = event
    if (event.button !== 0 || opensMenu(event) || !(target instanceof Element))
      return
    if (target.closest(EDITED_TITLE)) return event.stopPropagation()
    if (view.state.readOnly) return
    if (target.closest(TOGGLE)) return event.preventDefault()
    if (target.closest(INTERACTIVE)) return
    if (target.closest(`.${TITLE_CLASS}`)) return
    const slot =
      this.slots.find(({ el }) => el.contains(target)) ??
      this.nearestSlot(event)
    if (!slot) return
    event.preventDefault()
    event.stopPropagation()
    if (this.tick(slot, event)) return
    enterPiece(view, slot.piece, { x: event.clientX, y: event.clientY, event })
  }

  private tick(slot: LayoutSlot, { clientX: x, clientY: y }: MouseEvent) {
    const boxes = [...slot.el.querySelectorAll('input[type="checkbox"]')]
    const at = boxes.findIndex((box) => {
      const { left, right, top, bottom } = box.getBoundingClientRect()
      return x >= left - 2 && x <= right + 2 && y >= top - 2 && y <= bottom + 2
    })
    if (at < 0) return false
    const { state } = this.view
    const { from, to } = slot.piece
    const tasks = [
      ...state
        .sliceDoc(from, to)
        .matchAll(/^[ \t>]*(?:[-*+]|\d+[.)])[ \t]+\[([ xX])\][ \t]/gm),
    ]
    const task = tasks[at]
    if (!task || tasks.length !== boxes.length) return false
    const pos = from + task.index + task[0].length - 3
    editLayout(this.view, {
      changes: {
        from: pos,
        to: pos + 1,
        insert: task[1] === ' ' ? 'x' : ' ',
      },
      scrollIntoView: false,
    })
    return true
  }

  private nodeAround(el: Element) {
    for (let at: Element | null = el; at; at = at.parentElement) {
      const node = this.nodes.get(at)
      if (node) return node
    }
    return undefined
  }

  private click(event: MouseEvent) {
    const { view } = this
    const { target } = event
    if (view.state.readOnly || !(target instanceof Element)) return
    if (target.closest(EDITED_TITLE)) {
      event.preventDefault()
      event.stopPropagation()
      return
    }
    const toggle = target.closest<HTMLElement>(TOGGLE)
    const node = toggle && this.nodeAround(toggle)
    if (node) {
      const name = toggle.dataset.toggle!
      const isOn = (node.options[name] ?? 'false') !== 'false'
      setOption(view, node, name, isOn ? null : true)
      return
    }
    const words = target.closest(`.${TITLE_CLASS}`)
    if (words) {
      const tab = words.closest('[role="tab"]')
      if (tab && tab.getAttribute('aria-selected') !== 'true') return
      event.preventDefault()
      event.stopPropagation()
      this.editTitle(words as HTMLElement, event)
      return
    }
    const item = target.closest('summary')?.parentElement
    if (
      item instanceof HTMLDetailsElement &&
      item.open &&
      this.active &&
      item.contains(this.slotAt(this.active.piece)?.el ?? null)
    )
      leaveLayout(view, this.layout, true)
  }

  private titleNode(words: Element): LayoutNode | undefined {
    const tab = words.closest('[role="tab"]')
    return this.nodeAround(
      tab
        ? document.getElementById(tab.getAttribute('aria-controls')!)!
        : words,
    )
  }

  editTitleOf(node: LayoutNode) {
    for (const words of this.drawn.querySelectorAll<HTMLElement>(
      `.${TITLE_CLASS}`,
    ))
      if (this.titleNode(words)?.from === node.from && isShown(words))
        return this.editTitle(words)
  }

  private editTitle(words: HTMLElement, at?: MouseEvent) {
    const { view } = this
    const node = this.titleNode(words)
    if (!node) return
    const option = optionOf(words)
    const before = words.textContent
    words.contentEditable = 'plaintext-only'
    words.spellcheck = false
    words.focus()
    const range = document.createRange()
    range.selectNodeContents(words)
    const place =
      at && document.caretPositionFromPoint?.(at.clientX, at.clientY)
    if (
      place &&
      words.contains(place.offsetNode) &&
      node.options[option]?.trim()
    ) {
      range.setStart(place.offsetNode, place.offset)
      range.collapse(true)
    }
    const selection = document.getSelection()
    selection?.removeAllRanges()
    selection?.addRange(range)
    const done = new AbortController()
    const { signal } = done
    const finish = (keep: boolean) => {
      if (signal.aborted) return
      done.abort()
      words.removeAttribute('contenteditable')
      const text = words.textContent.replace(/\s+/g, ' ').trim()
      const now = this.titleNode(words) ?? node
      if (keep && text !== before) setOption(view, now, option, text || null)
      else words.textContent = before
    }
    words.addEventListener('blur', () => finish(true), { signal })
    words.addEventListener('paste', (event) => event.stopPropagation(), {
      signal,
    })
    for (const type of ['keyup', 'keypress', 'beforeinput', 'input'] as const)
      words.addEventListener(
        type,
        (event) => {
          event.stopPropagation()
          if (type === 'keyup') event.preventDefault()
        },
        { signal },
      )
    words.addEventListener(
      'keydown',
      (event) => {
        event.stopPropagation()
        const { key, isComposing, keyCode } = event
        if (isComposing || keyCode === IME_KEY) return
        if (!['Enter', 'Escape', 'ArrowDown', 'Tab'].includes(key)) return
        event.preventDefault()
        const { from } = node
        finish(key !== 'Escape')
        const inside = this.layout.pieces.find(
          ({ parent }) => parent.from === from,
        )
        view.focus()
        if (inside) enterPiece(view, inside, { edge: 'start' })
      },
      { signal },
    )
  }

  private menu(event: MouseEvent) {
    const { view } = this
    if (view.state.readOnly || !(event.target instanceof Element)) return
    if (event.target.closest(EDITED_TITLE)) return
    const slot = this.nearestSlot(event)
    if (!slot || slot.isHole) return
    const { clientX, clientY, button } = event
    event.preventDefault()
    event.stopPropagation()
    enterPiece(view, slot.piece, { x: clientX, y: clientY })
    const options = { bubbles: true, cancelable: true, composed: true }
    view.contentDOM.dispatchEvent(
      new MouseEvent('contextmenu', { ...options, clientX, clientY, button }),
    )
  }

  private scrolled({ target }: Event) {
    const { view } = this
    const hole = this.active && this.slotAt(this.active.piece)?.el
    const mine = Date.now() - this.showing < SETTLED_MS * 2
    if (mine) return measure(view)
    if (!hole || !(target as Element).contains(hole)) {
      if (this.settle !== undefined) this.settleLater()
      return
    }
    view.dispatch({ effects: pauseLayout.of(true) })
    this.settleLater()
  }

  private settleLater() {
    const { view } = this
    clearTimeout(this.settle)
    this.settle = setTimeout(() => {
      this.settle = undefined
      const { head } = view.state.selection.main
      const piece = this.layout.pieces.find(
        ({ from, to }) => from <= head && head <= to,
      )
      if (!piece || this.isPieceShown(piece))
        view.dispatch({ effects: pauseLayout.of(false) })
      else this.enterShown(piece)
    }, SETTLED_MS)
  }

  private enterShown(hidden: LayoutPiece) {
    const { pieces } = this.layout
    const at = pieces.indexOf(hidden)
    const near = pieces
      .filter((piece) => !piece.gap && this.isPieceShown(piece))
      .toSorted(
        (a, b) =>
          Math.abs(pieces.indexOf(a) - at) - Math.abs(pieces.indexOf(b) - at),
      )[0]
    if (near) enterPiece(this.view, near, { edge: 'end' })
    else leaveLayout(this.view, this.layout, true)
  }

  private changed(part: HTMLElement) {
    const { view, active } = this
    measure(view)
    if (!active || this.settle !== undefined) return
    if (this.isPieceShown(active.piece)) return
    const slot = this.slots.find(({ el }) => part.contains(el) && isShown(el))
    if (slot) enterPiece(view, slot.piece, { edge: 'end' })
    else this.enterShown(active.piece)
  }

  destroy() {
    clearTimeout(this.settle)
    this.listening.abort()
    this.observer.disconnect()
    this.controls?.stop()
    for (const slot of this.slots) slot.destroy()
    this.stage?.remove()
  }
}

const hosts = new WeakMap<EditorView, Map<number, LayoutHost>>()
const hostOf = new WeakMap<HTMLElement, LayoutHost>()
const latest = new Map<number, LayoutHost>()

export const layoutHost = (view: EditorView, { id }: Layout) =>
  hosts.get(view)?.get(id)

const known = (host: LayoutHost) => layoutHost(host.view, host.layout) === host

function forget(host: LayoutHost) {
  const { id } = host.layout
  if (known(host)) hosts.get(host.view)!.delete(id)
  if (latest.get(id) === host) latest.delete(id)
  host.destroy()
}

class LayoutWidget extends WidgetType {
  constructor(
    readonly layout: Layout,
    readonly active: ActiveLayout | null,
    readonly round: number,
    readonly draw: DrawSource,
    readonly openMenu: OpenLayoutMenu | undefined,
  ) {
    super()
  }

  eq(other: LayoutWidget) {
    return (
      other.layout === this.layout &&
      other.active === this.active &&
      other.round === this.round
    )
  }

  get estimatedHeight() {
    const { layout, active } = this
    const host = latest.get(layout.id)
    if (!host) return -1
    return active ? host.heightAbove(active.piece, layout) : host.height
  }

  toDOM(view: EditorView) {
    const { id } = this.layout
    const all = hosts.get(view) ?? new Map<number, LayoutHost>()
    hosts.set(view, all)
    const floating = all.get(id)
    if (floating && floating.box !== floating.el) {
      floating.land()
      floating.update(this.layout, this.active, this.round)
      return floating.el
    }
    const host = new LayoutHost(view, this.draw, this.openMenu)
    all.set(id, host)
    latest.set(id, host)
    hostOf.set(host.el, host)
    host.update(this.layout, this.active, this.round)
    return host.el
  }

  updateDOM(el: HTMLElement, _view: EditorView, before: LayoutWidget) {
    if (before.layout.id !== this.layout.id) return false
    hostOf.get(el)!.update(this.layout, this.active, this.round)
    return true
  }

  coordsAt(el: HTMLElement, pos: number) {
    const host = hostOf.get(el)
    return host && !this.active ? host.boxAt(this.layout.from + pos) : null
  }

  destroy(el: HTMLElement) {
    const host = hostOf.get(el)
    if (!host) return
    const { view, layout } = host
    const { active } = view.state.facet(liveLayouts)
    if (known(host) && active?.layout.id === layout.id) host.float()
    else forget(host)
  }

  ignoreEvent() {
    return true
  }
}

class RestWidget extends WidgetType {
  constructor(readonly id: number) {
    super()
  }

  eq(other: RestWidget) {
    return other.id === this.id
  }

  get estimatedHeight() {
    return latest.get(this.id)?.below ?? -1
  }

  toDOM(view: EditorView) {
    const el = document.createElement('div')
    el.className = REST_CLASS
    el.contentEditable = 'false'
    el.style.height = `${hosts.get(view)?.get(this.id)?.below ?? 0}px`
    return el
  }

  ignoreEvent() {
    return true
  }
}

function updateFloating(view: EditorView) {
  const { active } = view.state.facet(liveLayouts)
  for (const host of hosts.get(view)?.values() ?? []) {
    if (host.box === host.el) continue
    if (active?.layout.id !== host.layout.id) forget(host)
    else if (active !== host.active)
      host.update(active.layout, active, view.state.field(drawingRound))
  }
}

const frame = BlockWrapper.create({
  tagName: 'div',
  attributes: { class: FRAME_CLASS },
  rank: 2,
})

type Drawn = {
  decorations: DecorationSet
  wrappers: RangeSet<BlockWrapper>
}

const measuring = new WeakMap<EditorView, object>()

function fitAll(view: EditorView) {
  let changed = false
  for (const host of hosts.get(view)?.values() ?? [])
    changed = host.fit() || changed
  return changed
}

function measure(view: EditorView) {
  let request = measuring.get(view)
  if (!request) {
    request = {}
    measuring.set(view, request)
  }
  view.requestMeasure({
    key: request,
    read: () => null,
    write: () => {
      if (fitAll(view)) view.requestMeasure({ read: () => null })
    },
  })
}

type Measured = EditorView & {
  measure: () => void
  viewState: { printing: boolean; scrollTarget: object | null }
}

type Held = { id: number; top: number; follow: boolean }

const held = new WeakMap<EditorView, Held>()

const scrollerOf = (view: EditorView) => {
  for (let el: Element | null = view.scrollDOM; el; el = el.parentElement)
    if (
      el.scrollHeight > el.clientHeight &&
      /auto|scroll/.test(getComputedStyle(el).overflowY)
    )
      return el
  return document.scrollingElement ?? document.documentElement
}

function isSamePlace(a: ActiveLayout | null, b: ActiveLayout | null) {
  if (!a || !b) return a === b
  return (
    a.piece === b.piece ||
    (a.layout.id === b.layout.id &&
      a.layout.pieces.length === b.layout.pieces.length &&
      a.layout.pieces.indexOf(a.piece) === b.layout.pieces.indexOf(b.piece))
  )
}

function holdStill(view: EditorView, before: Layouts, follow: boolean) {
  const after = view.state.facet(liveLayouts)
  if (isSamePlace(before.active, after.active)) return
  const edge = Math.max(0, view.scrollDOM.getBoundingClientRect().top)
  for (const at of [before.active, after.active]) {
    const host = at && layoutHost(view, at.layout)
    if (!host) continue
    const { top, bottom } = host.box.getBoundingClientRect()
    const end = top + host.drawn.offsetHeight
    if (Math.max(bottom, end) <= edge || top >= window.innerHeight) continue
    const followed = held.get(view)?.follow ?? false
    held.set(view, { id: at.layout.id, top, follow: follow || followed })
    queueMicrotask(() => settle(view))
    return
  }
}

function settle(view: EditorView) {
  const hold = held.get(view)
  held.delete(view)
  if (!hold || !view.dom.isConnected) return
  const measured = view as Measured
  const { layouts } = view.state.facet(liveLayouts)
  const layout = layouts.find(({ id }) => id === hold.id)
  if (!layout) return
  const { from, to } = view.viewport
  const isWhole = from <= layout.from && layout.to <= to
  const { viewState } = measured
  const target = viewState.scrollTarget
  viewState.scrollTarget = null
  if (!isWhole && view.state.doc.lines <= MAX_LINES) viewState.printing = true
  measured.measure()
  viewState.printing = false
  const moved = () => {
    const top = layoutHost(view, layout)?.box.getBoundingClientRect().top
    return top === undefined ? 0 : top - hold.top
  }
  for (let i = 0; i < MAX_FITS && Math.abs(moved()) >= 1; i++) {
    scrollerOf(view).scrollTop += moved()
    measured.measure()
  }
  if (target) {
    viewState.scrollTarget = target
    view.requestMeasure()
  } else if (hold.follow)
    view.dispatch({
      effects: EditorView.scrollIntoView(view.state.selection.main),
    })
}

type Point = { x?: number; y?: number; edge?: 'start' | 'end' }

export function enterPiece(
  view: EditorView,
  piece: LayoutPiece,
  { x, y, edge = 'end', event }: Point & { event?: MouseEvent } = {},
) {
  const { from, to, missing } = piece
  const placed = x !== undefined
  if (!view.hasFocus) view.focus()
  if (missing)
    editLayout(view, {
      changes: { from, insert: '\n' },
      selection: { anchor: from + 1 },
      scrollIntoView: !event,
    })
  else {
    const { doc } = view.state
    let anchor = edge === 'start' ? from : to
    const text = doc.sliceString(from, to)
    if (text.trim())
      anchor =
        edge === 'start'
          ? from + text.search(/\S/)
          : from + text.trimEnd().length
    view.dispatch({
      selection: { anchor },
      effects: placed ? holdReveal.of(true) : [],
      scrollIntoView: !placed,
      userEvent: 'select',
    })
  }
  if (!placed) return
  settle(view)
  const lines = EditedLines.in(view)
  const release = () => view.dispatch({ effects: holdReveal.of(false) })
  if (!lines) return release()
  const box = lines.box
  const top = y ?? (edge === 'start' ? box.top : box.bottom)
  const under =
    event &&
    (view.root as Document).elementFromPoint(event.clientX, event.clientY)
  if (event && under && lines.contains(under)) {
    release()
    const { clientX, clientY, detail, shiftKey, ctrlKey, metaKey } = event
    under.dispatchEvent(
      new MouseEvent('mousedown', {
        bubbles: true,
        cancelable: true,
        composed: true,
        view: window,
        button: 0,
        buttons: 1,
        clientX,
        clientY,
        detail,
        shiftKey,
        ctrlKey,
        metaKey,
      }),
    )
    return
  }
  const pos = view.posAtCoords(
    {
      x: Math.min(Math.max(x, box.left + 1), box.right - 1),
      y: Math.min(Math.max(top, box.top + 4), box.bottom - 4),
    },
    false,
  )
  const goal = x - view.contentDOM.getBoundingClientRect().left
  view.dispatch({
    selection: EditorSelection.cursor(pos, undefined, undefined, goal),
    effects: holdReveal.of(false),
    scrollIntoView: true,
    userEvent: 'select',
  })
}

export function leaveLayout(
  view: EditorView,
  { from, to }: Layout,
  forward: boolean,
) {
  const { doc } = view.state
  const atEdge = forward ? to === doc.length : from === 0
  if (!atEdge) {
    view.dispatch({
      selection: { anchor: forward ? to + 1 : from - 1 },
      scrollIntoView: true,
      userEvent: 'select',
    })
    return
  }
  if (view.state.readOnly) return
  editLayout(view, {
    changes: { from: forward ? to : 0, insert: '\n' },
    selection: { anchor: forward ? to + 1 : 0 },
  })
}

export function layoutView(
  draw: DrawSource,
  openMenu?: OpenLayoutMenu,
): Extension {
  function build(state: EditorState): Drawn {
    const { layouts, active, raw } = state.facet(liveLayouts)
    const round = state.field(drawingRound)
    const decorations: Range<Decoration>[] = []
    const wrappers: Range<BlockWrapper>[] = []
    for (const layout of layouts) {
      if (layout.id === raw) continue
      const at = active?.layout === layout ? active : null
      const widget = new LayoutWidget(layout, at, round, draw, openMenu)
      wrappers.push(frame.range(layout.from, layout.to))
      const { from, to } = at?.shown ?? { from: layout.to + 1, to: 0 }
      decorations.push(
        Decoration.replace({ widget, block: true }).range(
          layout.from,
          from - 1,
        ),
      )
      if (!at) continue
      decorations.push(
        Decoration.replace({
          widget: new RestWidget(layout.id),
          block: true,
        }).range(to + 1, layout.to),
      )
    }
    return {
      decorations: Decoration.set(decorations, true),
      wrappers: BlockWrapper.set(wrappers, true),
    }
  }

  const field = StateField.define<Drawn>({
    create: build,
    update(value, { state, startState }) {
      const layouts = state.facet(liveLayouts)
      const before = startState.facet(liveLayouts)
      return layouts.layouts === before.layouts &&
        layouts.active === before.active &&
        layouts.raw === before.raw &&
        startState.field(drawingRound, false) === state.field(drawingRound)
        ? value
        : build(state)
    },
    provide: (from) => [
      EditorView.decorations.from(from, ({ decorations }) => decorations),
      Prec.lowest(
        EditorView.blockWrappers.from(from, ({ wrappers }) => wrappers),
      ),
    ],
  })

  return [
    field,
    EditorView.scrollHandler.of((view, { head }) => {
      const { layouts, active } = view.state.facet(liveLayouts)
      const layout = layouts.find(({ from, to }) => from <= head && head <= to)
      if (layout && layout !== active?.layout)
        layoutHost(view, layout)?.uncover(head)
      return false
    }),
    ViewPlugin.define((view) => {
      measure(view)
      return {
        update(update: ViewUpdate) {
          const { docChanged, geometryChanged, viewportChanged } = update
          holdStill(
            view,
            update.startState.facet(liveLayouts),
            update.transactions.some((tr) => tr.scrollIntoView),
          )
          if (docChanged || geometryChanged || viewportChanged) measure(view)
        },
        docViewUpdate() {
          updateFloating(view)
          fitAll(view)
        },
        destroy() {
          for (const host of hosts.get(view)?.values() ?? []) forget(host)
          hosts.delete(view)
        },
      }
    }),
  ]
}

export function editLayoutTitle(view: EditorView) {
  const titled = () => {
    const { active } = view.state.facet(liveLayouts)
    return active && { active, node: active.piece.parent }
  }
  const now = titled()
  if (!now) return
  if (shownOption(now.node) === undefined) {
    const option = titleOption(now.node)
    setOption(
      view,
      now.node,
      option,
      option[0]!.toUpperCase() + option.slice(1),
    )
  }
  const next = titled()
  if (next) layoutHost(view, next.active.layout)?.editTitleOf(next.node)
}
