import { VideoSkeleton } from '@memomori-app/shade/file/components/atoms/player-skeleton'
import { skeletonStatus } from '@memomori-app/shade/core/lib/skeleton-status'

export function ModelSkeleton({ embedded = false }: { embedded?: boolean }) {
  if (embedded) return <VideoSkeleton embedded />
  return (
    <div
      {...skeletonStatus}
      className="skeleton-enter pointer-events-none flex min-h-0 w-full flex-1"
    >
      <div className="skeleton-bar skeleton-sweep flex-1 rounded-none!" />
    </div>
  )
}
