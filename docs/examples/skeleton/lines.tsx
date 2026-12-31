import { Skeleton } from '@memomori-app/shade/core/components/atoms/skeleton'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

export default function Lines() {
  return (
    <div className="w-full max-w-sm">
      <Stack gap={3}>
        <Skeleton width="40%" height={5} />
        <Skeleton />
        <Skeleton width="80%" />
      </Stack>
    </div>
  )
}
