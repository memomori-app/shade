import { clsx } from 'clsx'

export function ProgressBar({
  label,
  ratio,
  valueText,
  danger = false,
  thin = false,
}: {
  label: string
  ratio: number
  valueText?: string
  danger?: boolean
  thin?: boolean
}) {
  const percent = Math.min(100, Math.max(0, ratio * 100))
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      aria-valuetext={valueText}
      className={clsx(
        'overflow-hidden bg-surface-active',
        thin ? 'h-1' : 'h-2 rounded-full',
      )}
    >
      <div
        className={clsx(
          'h-full transition-[width] duration-200',
          danger ? 'bg-danger-solid' : 'bg-primary',
        )}
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}
