import { clsx } from 'clsx'
import {
  AUDIO_WIDTH,
  VIDEO_RATIO,
  audioFrame,
  videoFrame,
} from '@memomori-app/shade/file/utils/player-frame'

const BAR = 'animate-pulse rounded-xs bg-surface-active'

export function VideoSkeleton() {
  return (
    <div
      aria-hidden
      className={clsx('m-auto', BAR)}
      style={videoFrame(VIDEO_RATIO)}
    />
  )
}

export function AudioSkeleton({ embedded = false }: { embedded?: boolean }) {
  return (
    <div aria-hidden className={clsx('@container', audioFrame(embedded))}>
      <div className={clsx('h-10 @lg:h-11', AUDIO_WIDTH, BAR)} />
    </div>
  )
}
