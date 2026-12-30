import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { rem } from '@memomori-app/shade/core/utils/rem'

export function Skeleton({
  width = '100%',
  height = 3,
}: {
  width?: number | string
  height?: number
}) {
  return (
    <span
      aria-hidden
      className="block max-w-full shrink-0 animate-pulse rounded-sm bg-surface-active"
      style={{
        width: typeof width === 'number' ? rem(width) : width,
        height: rem(height),
      }}
    />
  )
}

export function SkeletonRows({
  count = 8,
  rowHeight,
}: {
  count?: number
  rowHeight: number
}) {
  return (
    <Stack aria-hidden>
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="flex items-center lg:px-2"
          style={{ height: rowHeight }}
        >
          <Skeleton width="min(100% / 3, 16rem)" height={4} />
        </div>
      ))}
    </Stack>
  )
}

export function ListingSkeleton({ rows = 2 }: { rows?: number }) {
  return (
    <Stack role="status" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, row) => (
        <div
          key={row}
          className="flex items-center gap-3 border-b border-line px-2 py-3 last:border-b-0"
        >
          <div className="flex-1">
            <Skeleton height={4} />
          </div>
          <Skeleton width={28} />
          <Skeleton width={9} />
        </div>
      ))}
    </Stack>
  )
}
