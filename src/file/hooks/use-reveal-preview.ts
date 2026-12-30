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
  const revealRef = useLatest((id: string) => {
    const index = entries.findIndex(
      (entry) => entry.kind !== 'directory' && entry.id === id,
    )
    if (index >= 0) reveal(index)
  })

  const revealOpenRef = useLatest((path: string) => {
    const index = entries.findIndex((entry) => entry.path === path)
    if (index >= 0) reveal(index)
  })
  const listsOpen =
    openPath !== undefined && entries.some((entry) => entry.path === openPath)

  useEffect(() => {
    if (openPath !== undefined && listsOpen) revealOpenRef.current(openPath)
  }, [openPath, listsOpen, revealOpenRef])

  useEffect(() => {
    if (previewId !== undefined) revealRef.current(previewId)
  }, [previewId, revealRef])
}
