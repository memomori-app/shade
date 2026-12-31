import {
  ProgressRing,
  type ProgressStatus,
} from '@memomori-app/shade/core/components/atoms/progress-ring'
import { floatingButtonClass } from '@memomori-app/shade/core/components/molecules/floating-button'

const backgroundClass: Record<ProgressStatus, string> = {
  'in-progress': 'bg-primary',
  failure: 'bg-danger-solid text-on-danger',
}

export function UploadProgressButton({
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
      className={`fixed bottom-4 right-4 lg:bottom-6 lg:right-6 z-floating ${floatingButtonClass} ${backgroundClass[status]}`}
      aria-label="Show uploads"
    >
      <ProgressRing ratio={ratio} status={status} />
      <span className="relative text-xs font-semibold tabular-nums">
        {finished}/{total}
      </span>
    </button>
  )
}
