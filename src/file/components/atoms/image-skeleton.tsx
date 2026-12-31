import { skeletonStatus } from '@memomori-app/shade/core/lib/skeleton-status'
import { PREVIEW_SPACE } from '@memomori-app/shade/file/utils/player-frame'

export type ImageSize = { width: number; height: number }

const UNKNOWN_SIZE: ImageSize = { width: 640, height: 480 }

export function ImageSkeleton({ size = UNKNOWN_SIZE }: { size?: ImageSize }) {
  const ratio = size.width / size.height
  return (
    <div
      {...skeletonStatus}
      className={`skeleton-enter pointer-events-none flex h-full min-h-0 w-full flex-1 ${PREVIEW_SPACE}`}
    >
      <div className="@container-size flex flex-1">
        <div
          className="skeleton-bar skeleton-sweep m-auto rounded-md"
          style={{
            aspectRatio: ratio,
            width: `min(${size.width}px, 100cqw, 100cqh * ${ratio})`,
          }}
        />
      </div>
    </div>
  )
}
