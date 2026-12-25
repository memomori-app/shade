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
      className="block max-w-full shrink-0 animate-pulse rounded-xs bg-surface-active"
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
