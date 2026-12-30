import {
  CircularProgress,
  type ProgressStatus,
} from '@memomori-app/shade/core/components/atoms/circular-progress'

const fabButtonClass =
  'pointer-events-auto flex items-center justify-center size-14 rounded-full text-on-primary cursor-pointer border-none shadow-floating'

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
      className={`fixed bottom-4 right-4 lg:bottom-6 lg:right-6 z-floating ${fabButtonClass} ${fabBgClass[status]}`}
      aria-label="Show uploads"
    >
      <CircularProgress ratio={ratio} status={status} />
      <span className="relative text-xs font-semibold tabular-nums">
        {finished}/{total}
      </span>
    </button>
  )
}
