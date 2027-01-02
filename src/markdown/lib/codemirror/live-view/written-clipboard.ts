import { EditorState, Transaction, type ChangeSpec } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { leadingSpace } from '@memomori-app/shade/markdown/lib/codemirror/leading-space'
import { tableAt } from '@memomori-app/shade/markdown/lib/codemirror/live-view/table-model'
import {
  prefixLength,
  writtenBlocks,
  type WrittenBlock,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/written-block'

const prefixOf = (state: EditorState, block: WrittenBlock, pos: number) =>
  block.kind === 'indented'
    ? leadingSpace(state.doc.lineAt(pos).text)
    : block.prefix

function prefixAt(state: EditorState, pos: number) {
  if (tableAt(state, pos)) return ''
  const block = writtenBlocks(state, pos).find(
    ({ kind, from }) =>
      kind !== 'html' && (from < pos || (kind === 'indented' && from === pos)),
  )
  return block ? prefixOf(state, block, pos) : ''
}

const continuePasted = EditorState.transactionFilter.of((tr) => {
  const { startState: state } = tr
  if (!tr.isUserEvent('input.paste') && !tr.isUserEvent('input.drop')) return tr
  const edits: ChangeSpec[] = []
  let altered = false
  tr.changes.iterChanges((from, to, _fromB, _toB, text) => {
    const [first = '', ...rest] = text.toString().split('\n')
    const prefix = rest.length ? prefixAt(state, from) : ''
    const isContinued =
      prefix.includes('>') && rest.every((line) => /^[ \t]*>/.test(line))
    const added = isContinued ? '' : prefix
    if (added) altered = true
    const lines = rest.map((line) => added + line)
    edits.push({ from, to, insert: [first, ...lines].join('\n') })
  }, true)
  if (!altered) return tr
  const changes = state.changes(edits)
  return {
    changes,
    selection: { anchor: changes.mapPos(state.selection.main.to, 1) },
    effects: tr.effects,
    scrollIntoView: true,
    userEvent: tr.annotation(Transaction.userEvent),
  }
})

const copyCode = EditorView.clipboardOutputFilter.of((text, state) => {
  const { from, to } = state.selection.main
  const block = writtenBlocks(state, from).find(
    ({ kind }) => kind === 'code' || kind === 'indented',
  )
  if (!block?.content) return text
  const { content } = block
  if (from < content.from || to > content.to) return text
  const prefix = prefixOf(state, block, from)
  const [first, ...rest] = text.split('\n')
  return [
    first,
    ...rest.map((line) => line.slice(prefixLength(line, prefix))),
  ].join('\n')
})

export const writtenClipboard = [continuePasted, copyCode]
