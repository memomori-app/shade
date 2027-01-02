import { ChangeSet, EditorState, type ChangeSpec } from '@codemirror/state'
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

const quotesIn = (line: string) =>
  /^(?:[ \t]*>)*/.exec(line)![0].split('>').length - 1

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
  const added: ChangeSpec[] = []
  tr.changes.iterChanges((from, _to, fromB, _toB, text) => {
    if (text.lines === 1) return
    const prefix = prefixAt(state, from)
    const quotes = quotesIn(prefix)
    const lines = [...text.iterLines()].slice(1)
    const isContinued =
      quotes > 0 && lines.every((line) => quotesIn(line) >= quotes)
    if (!prefix || isContinued) return
    for (let n = 2; n <= text.lines; n++)
      added.push({ from: fromB + text.line(n).from, insert: prefix })
  }, true)
  if (!added.length) return tr
  const changes = ChangeSet.of(added, tr.newDoc.length)
  return [
    tr,
    {
      changes,
      selection: tr.newSelection.map(changes, 1),
      sequential: true,
    },
  ]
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
  const [first = '', ...rest] = text.split('\n')
  const line = state.doc.lineAt(from)
  const start = line.from + prefixLength(line.text, prefix)
  return [
    first.slice(Math.max(0, start - from)),
    ...rest.map((line) => line.slice(prefixLength(line, prefix))),
  ].join('\n')
})

export const writtenClipboard = [continuePasted, copyCode]
