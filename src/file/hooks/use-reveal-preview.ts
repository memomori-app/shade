import { useEffect } from 'react'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import { usePreviewId } from '@memomori-app/shade/file/state/contexts/file-list-context'
import type { ListEntry } from '@memomori-app/shade/file/state/domain/list-entry'

export function useRevealPreview(
  entries: ListEntry[],
  reveal: (index: number) => void,
) {
  const previewId = usePreviewId()
  const revealRef = useLatest((id: string) => {
    const index = entries.findIndex(
      (entry) => entry.kind !== 'directory' && entry.id === id,
    )
    if (index >= 0) reveal(index)
  })

  useEffect(() => {
    if (previewId !== undefined) revealRef.current(previewId)
  }, [previewId, revealRef])
}
