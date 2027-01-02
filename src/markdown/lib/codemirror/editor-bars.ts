import { completionStatus } from '@codemirror/autocomplete'
import { Facet, type EditorState, type Extension } from '@codemirror/state'
import { EditorView, ViewPlugin, type ViewUpdate } from '@codemirror/view'
import type { LucideIcon } from 'lucide-react'
import { nearestScroller } from '@memomori-app/shade/core/utils/nearest-scroller'
import { drawIcon } from '@memomori-app/shade/markdown/lib/codemirror/draw-icon'

const GAP = 4
const INSET = 8
const ICON_SIZE = 14

type Lines = { top: number; bottom: number }
export type Box = Lines & { left: number; right: number }
type Place = { box: Box; line?: Lines; over?: boolean }

type BarButton<T> = {
  label: string
  Icon?: LucideIcon
  run: (view: EditorView, event: MouseEvent, target: T) => void
  isDisabled?: (target: T) => boolean
  isHidden?: (target: T) => boolean
  isPressed?: (target: T) => boolean
}

export type BarGroup<T> = {
  items: readonly (BarButton<T> | ((target: T) => string))[]
  isHidden?: (target: T) => boolean
}

type Bar<T> = {
  label: string
  find: (state: EditorState) => T | null
  groups: readonly BarGroup<T>[]
  place: (view: EditorView, target: T) => Place | null
  waitsForPointer?: boolean
}

function shownLines(view: EditorView): Lines {
  const { dom, scrollDOM, contentDOM } = view
  const inner = nearestScroller(contentDOM)
  const scrollsItself = scrollDOM.scrollHeight > scrollDOM.clientHeight
  const end = scrollsItself ? inner : nearestScroller(dom)
  const margins = view.state
    .facet(EditorView.scrollMargins)
    .map((margin) => margin(view))
  const reserved = (side: 'top' | 'bottom') =>
    Math.max(0, ...margins.map((margin) => margin?.[side] ?? 0))
  return {
    top: Math.max(inner?.getBoundingClientRect().top ?? 0, 0) + reserved('top'),
    bottom:
      Math.min(
        end?.getBoundingClientRect().bottom ?? window.innerHeight,
        window.innerHeight,
      ) - reserved('bottom'),
  }
}

function besideTop(box: Lines, line: Lines, area: Lines, height: number) {
  const space = height + GAP
  if (box.top - space >= area.top) return box.top - space
  if (box.bottom + space <= area.bottom) return box.bottom + GAP
  if (line.top - space >= area.top + GAP) return area.top + GAP
  return area.bottom - space
}

function topOf(
  { box, line = box, over }: Place,
  area: Lines,
  height: number,
): number {
  const inside = Math.max(box.top, area.top) + INSET
  return over && inside + height + INSET <= box.bottom
    ? inside
    : besideTop(box, line, area, height)
}

export function boxAt(view: EditorView, from: number, to: number): Box | null {
  const start = view.coordsAtPos(from, 1)
  const end = view.coordsAtPos(to, -1)
  if (!start && !end) return null
  const { left, right } = view.contentDOM.getBoundingClientRect()
  const oneLine = start && end && end.top < start.bottom
  return {
    top: start?.top ?? -Infinity,
    bottom: end?.bottom ?? Infinity,
    left: start?.left ?? left,
    right: oneLine ? end.right : right,
  }
}

type Update = (target: unknown) => void
type Built = { el: HTMLElement; update: Update }

const setShown = (el: HTMLElement, shown: boolean) => {
  el.style.display = shown ? '' : 'none'
}

const barHost = ViewPlugin.define((view) => {
  const built = new Map<Bar<unknown>, Built>()
  let pressed = false
  let suggesting = false
  let found: { bar: Bar<unknown>; target: unknown } | null = null

  function drawText(read: (target: unknown) => string): Built {
    const el = document.createElement('span')
    el.className = 'cm-editor-bar-text'
    return {
      el,
      update(target) {
        el.textContent = read(target)
      },
    }
  }

  function drawButton(item: BarButton<unknown>): Built {
    const { label, Icon, run, isDisabled, isHidden, isPressed } = item
    const el = document.createElement('button')
    el.type = 'button'
    el.tabIndex = -1
    if (Icon) {
      el.className = 'cm-editor-bar-icon'
      el.setAttribute('aria-label', label)
      el.title = label
      el.append(drawIcon(Icon, ICON_SIZE))
    } else el.textContent = label
    el.addEventListener('click', (event) => {
      if (found) run(view, event, found.target)
    })
    return {
      el,
      update(target) {
        if (isDisabled) el.disabled = isDisabled(target)
        if (isHidden) setShown(el, !isHidden(target))
        if (isPressed) el.setAttribute('aria-pressed', `${isPressed(target)}`)
      },
    }
  }

  function drawGroup({ items, isHidden }: BarGroup<unknown>): Built {
    const el = document.createElement('div')
    el.className = 'cm-editor-bar-group'
    const drawn = items.map((item) =>
      typeof item === 'function' ? drawText(item) : drawButton(item),
    )
    el.append(...drawn.map((item) => item.el))
    return {
      el,
      update(target) {
        if (isHidden) setShown(el, !isHidden(target))
        for (const item of drawn) item.update(target)
      },
    }
  }

  function build({ label, groups }: Bar<unknown>): Built {
    const el = document.createElement('div')
    el.className = 'cm-editor-bar'
    el.contentEditable = 'false'
    el.setAttribute('role', 'toolbar')
    el.setAttribute('aria-label', label)
    el.style.visibility = 'hidden'
    el.addEventListener('mousedown', (event) => event.preventDefault())
    const drawn = groups.map(drawGroup)
    el.append(...drawn.map((group) => group.el))
    view.dom.append(el)
    return {
      el,
      update(target) {
        for (const group of drawn) group.update(target)
      },
    }
  }

  function dropRemoved() {
    const bars = view.state.facet(editorBars)
    for (const [bar, { el }] of built)
      if (!bars.includes(bar)) {
        el.remove()
        built.delete(bar)
      }
  }

  function current() {
    const { state } = view
    const status = completionStatus(state)
    if (status !== 'pending') suggesting = status === 'active'
    if (state.readOnly || !view.hasFocus || suggesting) return null
    for (const bar of state.facet(editorBars)) {
      const target = bar.find(state)
      if (target) return { bar, target }
    }
    return null
  }

  function read() {
    if (!found || (pressed && found.bar.waitsForPointer)) return null
    const { bar, target } = found
    const place = bar.place(view, target)
    if (!place) return null
    const { box } = place
    const area = shownLines(view)
    if (box.bottom <= area.top || box.top >= area.bottom) return null
    const origin = view.dom.getBoundingClientRect()
    const content = view.contentDOM.getBoundingClientRect()
    const { paddingLeft } = getComputedStyle(view.contentDOM)
    const start = content.left + parseFloat(paddingLeft)
    const { width, height } = built.get(bar)!.el.getBoundingClientRect()
    const centered = (box.left + box.right - width) / 2
    return {
      bar,
      left:
        Math.max(
          origin.left,
          Math.min(Math.max(start, centered), origin.right - width),
        ) - origin.left,
      top: topOf(place, area, height) - origin.top,
    }
  }

  function write(shown: ReturnType<typeof read>) {
    for (const [bar, { el }] of built) {
      const on = shown?.bar === bar
      el.style.visibility = on ? '' : 'hidden'
      if (!on) continue
      el.style.left = `${shown.left}px`
      el.style.top = `${shown.top}px`
    }
  }

  const place = { key: 'cm-editor-bar', read, write }
  function refresh() {
    found = current()
    if (found) {
      const { bar, target } = found
      if (!built.has(bar)) built.set(bar, build(bar))
      built.get(bar)!.update(target)
    }
    view.requestMeasure(place)
  }

  const { ownerDocument } = view.dom
  const controller = new AbortController()
  const { signal } = controller
  ownerDocument.addEventListener(
    'scroll',
    () => {
      if (found) view.requestMeasure(place)
    },
    { capture: true, passive: true, signal },
  )
  view.contentDOM.addEventListener(
    'mousedown',
    () => {
      pressed = true
    },
    { capture: true, signal },
  )
  for (const type of ['mouseup', 'dragend', 'blur'])
    window.addEventListener(
      type,
      () => {
        if (!pressed) return
        pressed = false
        view.requestMeasure(place)
      },
      { signal },
    )
  refresh()

  return {
    place: () => view.requestMeasure(place),
    update(update: ViewUpdate) {
      if (
        update.startState.facet(editorBars) !== update.state.facet(editorBars)
      )
        dropRemoved()
      refresh()
    },
    destroy() {
      controller.abort()
      for (const { el } of built.values()) el.remove()
    },
  }
})

export const placeBars = (view: EditorView) => view.plugin(barHost)?.place()

const theme = EditorView.baseTheme({
  '.cm-editor-bar': {
    position: 'absolute',
    display: 'flex',
    gap: '2px',
    zIndex: '3',
    fontSize: '13px',
    lineHeight: '1',
    whiteSpace: 'nowrap',
    userSelect: 'none',
  },
  '.cm-editor-bar-group': {
    display: 'flex',
    alignItems: 'center',
    height: '28px',
    borderRadius: '6px',
    color: 'var(--theme-on-primary)',
    backgroundColor: 'var(--theme-primary)',
  },
  '.cm-editor-bar-text': { padding: '0 4px' },
  '.cm-editor-bar button': {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    padding: '0 8px',
    borderRadius: '6px',
    cursor: 'pointer',
    touchAction: 'manipulation',
  },
  '.cm-editor-bar button.cm-editor-bar-icon': { width: '28px', padding: '0' },
  '.cm-editor-bar button:hover:not(:disabled)': {
    backgroundColor: 'var(--theme-primary-hover)',
  },
  '.cm-editor-bar button[aria-pressed="true"]': {
    backgroundColor:
      'color-mix(in srgb, var(--theme-on-primary) 25%, transparent)',
  },
  '.cm-editor-bar button:disabled': { opacity: '0.4', cursor: 'default' },
  '@media (pointer: coarse)': {
    '.cm-editor-bar-group': { height: '30px' },
    '.cm-editor-bar button': { padding: '0 12px' },
    '.cm-editor-bar button.cm-editor-bar-icon': { width: '40px' },
    '.cm-editor-bar button::after': {
      content: '""',
      position: 'absolute',
      inset: '-7px 0',
    },
  },
  '@media (pointer: coarse) and (max-width: 360px)': {
    '.cm-editor-bar button.cm-editor-bar-icon': { width: '28px' },
  },
})

const editorBars = Facet.define<Bar<unknown>>({
  enables: [barHost, theme],
})

export const editorBar = <T>(bar: Bar<T>): Extension =>
  editorBars.of(bar as Bar<unknown>)
