import {
  type ChangeSet,
  EditorSelection,
  type Extension,
  StateEffect,
  StateField,
  type Text,
} from '@codemirror/state'
import {
  EditorView,
  layer,
  type LayerMarker,
  RectangleMarker,
  ViewPlugin,
  type ViewUpdate,
} from '@codemirror/view'
import { freshDocument } from '@memomori-app/shade/markdown/lib/codemirror/sync-annotation'

export const REMOTE_CARET_MS = 5_000

export type RemoteEdit = { name: string | null }

type RemoteCarets = { edit: RemoteEdit; positions: readonly number[] }

export const showRemoteCarets = StateEffect.define<RemoteEdit>()
const hideCarets = StateEffect.define<null>()

function caretPositions(changes: ChangeSet, doc: Text): number[] {
  const positions: number[] = []
  let lastLine = -1
  changes.iterChanges((_fromA, _toA, fromB, toB) => {
    const line = doc.lineAt(fromB).number
    if (positions.length > 0 && line <= lastLine + 1) positions.pop()
    positions.push(toB)
    lastLine = doc.lineAt(toB).number
  })
  return positions
}

const remoteCaretsField = StateField.define<RemoteCarets | null>({
  create: () => null,
  update(carets, tr) {
    let next = carets
    if (next && tr.docChanged) {
      next = {
        ...next,
        positions: next.positions.map((pos) => tr.changes.mapPos(pos, -1)),
      }
    }
    for (const effect of tr.effects) {
      if (effect.is(showRemoteCarets))
        next = {
          edit: effect.value,
          positions: caretPositions(tr.changes, tr.newDoc),
        }
      else if (effect.is(hideCarets) || effect.is(freshDocument)) next = null
    }
    return next
  },
})

export function remoteCaretsOf(view: EditorView): RemoteCarets | null {
  return view.state.field(remoteCaretsField, false) ?? null
}

class CaretMarker implements LayerMarker {
  constructor(
    readonly caret: RectangleMarker,
    readonly edit: RemoteEdit,
    readonly opensLeft: boolean,
  ) {}

  eq(other: CaretMarker) {
    return (
      other.edit === this.edit &&
      other.opensLeft === this.opensLeft &&
      other.caret.eq(this.caret)
    )
  }

  draw() {
    const dom = this.caret.draw()
    dom.classList.toggle('cm-remote-caret-left', this.opensLeft)
    if (this.edit.name) {
      const label = document.createElement('span')
      label.className = 'cm-remote-caret-name'
      label.textContent = this.edit.name
      dom.append(label)
    }
    return dom
  }

  update(dom: HTMLElement, previous: CaretMarker) {
    if (previous.edit !== this.edit || !this.caret.update(dom, previous.caret))
      return false
    dom.classList.toggle('cm-remote-caret-left', this.opensLeft)
    return true
  }
}

const caretLayer = layer({
  above: true,
  class: 'cm-remote-carets',
  update: (update) =>
    update.startState.field(remoteCaretsField) !==
    update.state.field(remoteCaretsField),
  markers(view) {
    const carets = remoteCaretsOf(view)
    if (!carets) return []
    const { from, to } = view.viewport
    const visible = carets.positions.filter((pos) => pos >= from && pos <= to)
    return visible.flatMap((pos) =>
      RectangleMarker.forRange(
        view,
        'cm-remote-caret',
        EditorSelection.cursor(pos, -1),
      ).map(
        (caret) =>
          new CaretMarker(
            caret,
            carets.edit,
            caret.left > view.contentDOM.clientWidth / 2,
          ),
      ),
    )
  },
})

const caretTimer = ViewPlugin.fromClass(
  class {
    timer: ReturnType<typeof setTimeout> | undefined

    constructor(readonly view: EditorView) {}

    update(update: ViewUpdate) {
      const edit = update.state.field(remoteCaretsField)?.edit
      if (edit === update.startState.field(remoteCaretsField)?.edit) return
      clearTimeout(this.timer)
      if (!edit) return
      this.timer = setTimeout(
        () => this.view.dispatch({ effects: hideCarets.of(null) }),
        REMOTE_CARET_MS,
      )
    }

    destroy() {
      clearTimeout(this.timer)
    }
  },
)

const caretTheme = EditorView.baseTheme({
  '.cm-remote-carets': { pointerEvents: 'none' },
  '.cm-remote-caret': {
    width: '2px',
    marginLeft: '-1px',
    backgroundColor: 'var(--theme-selected)',
    animation: `cm-remote-caret ${REMOTE_CARET_MS}ms ease-out both`,
  },
  '.cm-remote-caret-name': {
    position: 'absolute',
    bottom: '100%',
    left: '0',
    padding: '1px 5px',
    borderRadius: '3px 3px 3px 0',
    backgroundColor: 'var(--theme-selected)',
    color: 'var(--theme-surface)',
    fontFamily: 'var(--font-sans, sans-serif)',
    fontSize: '11px',
    lineHeight: '1.4',
    whiteSpace: 'nowrap',
    maxWidth: '16rem',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  '.cm-remote-caret-left .cm-remote-caret-name': {
    left: 'auto',
    right: '0',
    borderRadius: '3px 3px 0 3px',
  },
  '@keyframes cm-remote-caret': {
    '0%': { opacity: '0' },
    '4%': { opacity: '1' },
    '85%': { opacity: '1' },
    '100%': { opacity: '0' },
  },
})

export const remoteCarets: Extension = [
  remoteCaretsField,
  caretLayer,
  caretTimer,
  caretTheme,
]
