import { SkeletonRows } from '@memomori-app/shade/core/components/atoms/skeleton'

export default function Rows() {
  return (
    <div className="w-full max-w-sm">
      <SkeletonRows count={4} rowHeight={44} />
    </div>
  )
}
