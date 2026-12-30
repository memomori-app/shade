import { ChangeSet, Text, Transaction } from '@codemirror/state'
import type { EditorView } from '@codemirror/view'
import { changesBetween } from '@memomori-app/shade/markdown/lib/codemirror/changes-between'
import { externalWriteAnnotations } from '@memomori-app/shade/markdown/lib/codemirror/sync-annotation'
import {
  type RemoteEdit,
  showRemoteCarets,
} from '@memomori-app/shade/markdown/lib/codemirror/remote-carets'

function normalizeLineBreaks(text: string): string {
  return text.replace(/\r\n?/g, '\n')
}

function remoteChangesOver(
  base: string,
  local: string,
  remote: string,
): ChangeSet {
  const normalizedBase = normalizeLineBreaks(base)
  const normalizedLocal = normalizeLineBreaks(local)
  const normalizedRemote = normalizeLineBreaks(remote)
  if (
    normalizedLocal === normalizedRemote ||
    normalizedBase === normalizedRemote
  ) {
    return ChangeSet.empty(normalizedLocal.length)
  }
  const theirs = changesBetween(normalizedBase, normalizedRemote)
  if (normalizedLocal === normalizedBase) return theirs
  return theirs.map(changesBetween(normalizedBase, normalizedLocal))
}

export function mergeText(base: string, local: string, remote: string) {
  const merged = remoteChangesOver(base, local, remote).apply(
    Text.of(normalizeLineBreaks(local).split('\n')),
  )
  return merged.toString()
}

export function applyRemoteContent(
  view: EditorView,
  base: string,
  remote: string,
  edit: RemoteEdit | null = null,
): string {
  const local = view.state.doc.toString()
  const changes = remoteChangesOver(base, local, remote)
  if (changes.empty) return local
  view.dispatch({
    changes,
    effects: edit ? showRemoteCarets.of(edit) : [],
    annotations: [...externalWriteAnnotations, Transaction.remote.of(true)],
  })
  return view.state.doc.toString()
}
