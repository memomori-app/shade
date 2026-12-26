import { Upload } from 'lucide-react'
import { SCRIM_CLASS } from '@memomori-app/shade/core/components/atoms/scrim'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'

export function DropOverlay({
  label,
  reading = false,
}: {
  label: string
  reading?: boolean
}) {
  return (
    <div
      role={reading ? 'status' : undefined}
      className={`pointer-events-none fixed inset-0 z-overlay flex items-center justify-center ${SCRIM_CLASS}`}
    >
      <div className="flex flex-col items-center gap-3 px-12 py-8 border-2 border-dashed border-on-overlay rounded-2xl text-on-overlay text-lg">
        {reading ? <Spinner size={32} /> : <Upload size={32} />}
        <span>{reading ? 'Reading files…' : label}</span>
      </div>
    </div>
  )
}
