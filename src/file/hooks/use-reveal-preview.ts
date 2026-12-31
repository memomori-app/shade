import { useEffect } from 'react'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import {
  useOpenPath,
  usePreviewId,
} from '@memomori-app/shade/file/state/contexts/file-list-context'
import type { ListEntry } from '@memomori-app/shade/file/state/domain/list-entry'

export function useRevealPreview(
  entries: ListEntry[],
  reveal: ((index: number) => void) | undefined,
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
    if (ready && listsOpen)
      revealWhere.current((entry) => entry.path === openPath)
  }, [ready, openPath, listsOpen, revealWhere])

  useEffect(() => {
    if (ready && previewId !== undefined)
      revealWhere.current(
        (entry) => entry.kind !== 'directory' && entry.id === previewId,
      )
  }, [ready, previewId, revealWhere])
}
