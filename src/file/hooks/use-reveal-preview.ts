import { useEffect } from 'react'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import {
  useOpenPath,
  usePreviewId,
} from '@memomori-app/shade/file/state/contexts/file-list-context'
import type { ListEntry } from '@memomori-app/shade/file/state/domain/list-entry'

export function useRevealPreview(
  entries: ListEntry[],
  reveal: (index: number) => void,
) {
  const previewId = usePreviewId()
  const openPath = useOpenPath()
  const revealWhere = useLatest((matches: (entry: ListEntry) => boolean) => {
    const index = entries.findIndex(matches)
    if (index >= 0) reveal(index)
  })
  const listsOpen =
    openPath !== undefined && entries.some((entry) => entry.path === openPath)

  useEffect(() => {
    if (listsOpen) revealWhere.current((entry) => entry.path === openPath)
  }, [openPath, listsOpen, revealWhere])

  useEffect(() => {
    if (previewId !== undefined)
      revealWhere.current(
        (entry) => entry.kind !== 'directory' && entry.id === previewId,
      )
  }, [previewId, revealWhere])
}
