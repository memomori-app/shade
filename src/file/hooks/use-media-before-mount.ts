import { useLayoutEffect, useRef } from 'react'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'

export function useMediaBeforeMount<Media extends HTMLMediaElement>({
  opened,
  failed,
}: {
  opened: (media: Media) => unknown
  failed: (media: Media) => unknown
}) {
  const player = useRef<Media>(null)
  const catchUp = useLatest((media: Media) => {
    if (media.error) failed(media)
    else if (media.readyState > 0) opened(media)
  })

  useLayoutEffect(() => {
    if (player.current) catchUp.current(player.current)
  }, [catchUp])

  return player
}
