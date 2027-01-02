import {
  Compartment,
  EditorSelection,
  EditorState,
  Facet,
  Prec,
  type Extension,
  type SelectionRange,
  type Text,
} from '@codemirror/state'
import { keymap, type EditorView } from '@codemirror/view'
import {
  formatWith,
  formatterFor,
  type FormatKind,
  type FormatTarget,
  type TidyLine,
} from '@memomori-app/shade/code/lib/formatter'
import { editorFile } from '@memomori-app/shade/code/lib/codemirror/editor-setup'
import { codeBinding } from '@memomori-app/shade/code/lib/component-shortcuts'
import { notifyToast } from '@memomori-app/shade/core/state/contexts/toast-context'

export const formatKind = Facet.define<FormatKind, FormatKind>({
  combine: (kinds) => kinds[0] ?? 'text',
})

export const layoutLineFormat = Facet.define<TidyLine, TidyLine | undefined>({
  combine: ([tidy]) => tidy,
})

const lock = new Compartment()

export const formatting = (): Extension => [
  Prec.highest(lock.of([])),
  keymap.of([codeBinding('format', formatDocumentCommand)]),
]

const targetOf = (state: EditorState): FormatTarget => ({
  kind: state.facet(formatKind),
  fileName: state.facet(editorFile).fileName ?? '',
})

function getLineAndColumn(doc: Text, offset: number) {
  const clamped = Math.max(0, Math.min(offset, doc.length))
  const line = doc.lineAt(clamped)
  return { lineIndex: line.number - 1, column: clamped - line.from }
}

function getOffsetForLineAndColumn(
  lines: readonly string[],
  lineIndex: number,
  column: number,
): number {
  const clampedLine = Math.max(0, Math.min(lineIndex, lines.length - 1))
  let offset = 0
  for (let i = 0; i < clampedLine; i++) {
    offset += lines[i]!.length + 1
  }
  return offset + Math.min(column, lines[clampedLine]!.length)
}

function mapRangeByLineAndColumn(
  doc: Text,
  formattedLines: readonly string[],
  range: SelectionRange,
) {
  const anchor = getLineAndColumn(doc, range.anchor)
  const head = getLineAndColumn(doc, range.head)
  return EditorSelection.range(
    getOffsetForLineAndColumn(formattedLines, anchor.lineIndex, anchor.column),
    getOffsetForLineAndColumn(formattedLines, head.lineIndex, head.column),
  )
}

function mapSelectionByLineAndColumn(
  doc: Text,
  selection: EditorSelection,
  formatted: string,
) {
  const formattedLines = formatted.split('\n')
  return EditorSelection.create(
    selection.ranges.map((range) =>
      mapRangeByLineAndColumn(doc, formattedLines, range),
    ),
    selection.mainIndex,
  )
}

export type FormatOutcome = 'formatted' | 'unchanged' | 'skipped'

export function formatFailureMessage(error: unknown): string {
  const reason =
    error instanceof Error ? error.message.split('\n')[0]?.trim() : ''
  return reason ? `Could not format: ${reason}` : 'Could not format this file'
}

export async function formatEditorDocument(
  view: EditorView,
): Promise<FormatOutcome> {
  if (view.state.facet(EditorState.readOnly)) return 'skipped'
  const formatter = formatterFor(targetOf(view.state))
  if (!formatter) return 'skipped'

  const originalDoc = view.state.doc
  const source = originalDoc.toString()

  view.dispatch({
    effects: lock.reconfigure(EditorState.readOnly.of(true)),
  })
  let formatted: string
  try {
    formatted = await formatWith(
      source,
      formatter,
      view.state.facet(layoutLineFormat),
    )
  } finally {
    view.dispatch({ effects: lock.reconfigure([]) })
  }

  if (!view.state.doc.eq(originalDoc)) return 'skipped'
  if (formatted === source) return 'unchanged'

  view.dispatch({
    changes: { from: 0, to: source.length, insert: formatted },
    selection: mapSelectionByLineAndColumn(
      view.state.doc,
      view.state.selection,
      formatted,
    ),
    scrollIntoView: true,
    userEvent: 'input.format',
  })

  return 'formatted'
}

export function formatDocumentCommand(view: EditorView): boolean {
  if (view.state.facet(EditorState.readOnly)) return false
  void formatEditorDocument(view).catch((error: unknown) => {
    notifyToast(formatFailureMessage(error))
  })
  return true
}
