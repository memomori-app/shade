import { clsx } from 'clsx'
import { skeletonStatus } from '@memomori-app/shade/core/lib/skeleton-status'
import {
  AUDIO_WIDTH,
  VIDEO_RATIO,
  VIDEO_SPACE,
  audioFrame,
  videoFrame,
} from '@memomori-app/shade/file/utils/player-frame'

export function VideoSkeleton({ embedded = false }: { embedded?: boolean }) {
  const bar = (
    <div
      {...skeletonStatus}
      className="skeleton-enter m-auto"
      style={videoFrame(VIDEO_RATIO)}
    >
      <div className="skeleton-bar skeleton-sweep size-full rounded-xs sm:rounded-md" />
    </div>
  )
  return embedded ? bar : <div className={VIDEO_SPACE}>{bar}</div>
}

export function AudioSkeleton({ embedded = false }: { embedded?: boolean }) {
  return (
    <div
      {...skeletonStatus}
      className={clsx('skeleton-enter @container', audioFrame(embedded))}
    >
      <div
        className={clsx(
          'skeleton-bar skeleton-sweep h-10 @lg:h-11',
          AUDIO_WIDTH,
        )}
      />
    </div>
  )
}
