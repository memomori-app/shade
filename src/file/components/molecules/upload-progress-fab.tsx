import {
  CircularProgress,
  type ProgressStatus,
} from '@memomori-app/shade/core/components/atoms/circular-progress'
import { fabClass } from '@memomori-app/shade/core/components/molecules/fab'

const fabBgClass: Record<ProgressStatus, string> = {
  'in-progress': 'bg-primary',
  failure: 'bg-danger-solid text-on-danger',
}

export function UploadProgressFab({
  finished,
  total,
  ratio,
  status,
  onExpand,
}: {
  finished: number
  total: number
  ratio: number
  status: ProgressStatus
  onExpand: () => void
}) {
  return (
    <button
      type="button"
      onClick={onExpand}
      className={`fixed bottom-4 right-4 lg:bottom-6 lg:right-6 z-floating ${fabClass} ${fabBgClass[status]}`}
      aria-label="Show uploads"
    >
      <CircularProgress ratio={ratio} status={status} />
      <span className="relative text-xs font-semibold tabular-nums">
        {finished}/{total}
      </span>
    </button>
  )
}
