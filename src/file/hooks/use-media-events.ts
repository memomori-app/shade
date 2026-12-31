import { useCallback, type SyntheticEvent } from 'react'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'

export function useMediaEvents<Media extends HTMLMediaElement>({
  opened,
  failed,
}: {
  opened: (media: Media) => unknown
  failed: (media: Media) => unknown
}) {
  const catchUp = useLatest((media: Media) => {
    if (media.error) failed(media)
    else if (media.readyState > 0) opened(media)
  })

  return {
    ref: useCallback(
      (media: Media | null) => {
        if (media) catchUp.current(media)
      },
      [catchUp],
    ),
    onLoadedMetadata: (event: SyntheticEvent<Media>) =>
      opened(event.currentTarget),
    onError: (event: SyntheticEvent<Media>) => failed(event.currentTarget),
  }
}
