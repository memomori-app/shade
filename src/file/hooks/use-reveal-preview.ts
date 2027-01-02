import { useEffect } from 'react'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import {
  useOpenPath,
  usePreviewId,
} from '@memomori-app/shade/file/state/contexts/file-list-context'
import type { ListEntry } from '@memomori-app/shade/file/state/domain/list-entry'

export type Revealed = { openPath?: string; previewId?: string }

export function useRevealPreview(
  entries: ListEntry[],
  reveal: ((index: number) => void) | undefined,
  revealed?: Revealed,
) {
  const previewId = usePreviewId()
  const openPath = useOpenPath()
  const revealWhere = useLatest((matches: (entry: ListEntry) => boolean) => {
    const index = entries.findIndex(matches)
    if (index >= 0) reveal?.(index)
  })
  const ready = reveal !== undefined
  const listsOpen =
    openPath !== undefined && entries.some((entry) => entry.path === openPath)

  useEffect(() => {
    if (!ready || !listsOpen || revealed?.openPath === openPath) return
    if (revealed) revealed.openPath = openPath
    revealWhere.current((entry) => entry.path === openPath)
  }, [ready, openPath, listsOpen, revealWhere, revealed])

  useEffect(() => {
    if (!ready || (revealed && revealed.previewId === previewId)) return
    if (revealed) revealed.previewId = previewId
    if (previewId === undefined) return
    revealWhere.current(
      (entry) => entry.kind !== 'directory' && entry.id === previewId,
    )
  }, [ready, previewId, revealWhere, revealed])
}
