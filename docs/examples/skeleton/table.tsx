import { TableSkeleton } from '@memomori-app/shade/core/components/atoms/skeleton'

export default function TableRows() {
  return (
    <div className="w-full max-w-sm">
      <TableSkeleton rows={3} />
    </div>
  )
}
