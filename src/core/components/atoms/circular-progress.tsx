export type ProgressStatus = 'in-progress' | 'failure'

const CIRCLE_RADIUS = 22
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS

const ringTrackClass: Record<ProgressStatus, string> = {
  'in-progress': 'stroke-on-primary/25',
  failure: 'stroke-red-900/40',
}
const ringFillClass: Record<ProgressStatus, string> = {
  'in-progress': 'stroke-on-primary',
  failure: 'stroke-on-destructive',
}

export function CircularProgress({
  ratio,
  status,
}: {
  ratio: number
  status: ProgressStatus
}) {
  const dash = CIRCLE_CIRCUMFERENCE * ratio
  return (
    <svg
      className="absolute inset-0"
      viewBox="0 0 56 56"
      width="56"
      height="56"
    >
      <circle
        cx="28"
        cy="28"
        r={CIRCLE_RADIUS}
        className={`fill-none ${ringTrackClass[status]}`}
        strokeWidth="3"
      />
      <circle
        cx="28"
        cy="28"
        r={CIRCLE_RADIUS}
        className={`fill-none ${ringFillClass[status]} transition-[stroke-dashoffset] duration-300`}
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={CIRCLE_CIRCUMFERENCE}
        strokeDashoffset={CIRCLE_CIRCUMFERENCE - dash}
        transform="rotate(-90 28 28)"
      />
    </svg>
  )
}
