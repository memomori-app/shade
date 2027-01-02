import { Play, Square } from 'lucide-react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'

export function NotebookToolbar({
  running = false,
  status,
  disabled = false,
  onRunAll,
  onStop,
}: {
  running?: boolean
  status?: string
  disabled?: boolean
  onRunAll: () => void
  onStop: () => void
}) {
  return (
    <div className="sticky top-0 z-10 flex min-h-12 items-center gap-2 bg-surface px-(--notebook-x,1rem) py-2">
      <Button
        size="sm"
        variant="outline"
        icon={running ? <Square className="fill-current" /> : <Play />}
        disabled={disabled && !running}
        onClick={running ? onStop : onRunAll}
      >
        {running ? 'Stop' : 'Run all'}
      </Button>
      <span
        role="status"
        className="flex min-w-0 items-center gap-1.5 text-sm text-muted"
      >
        {running && <Spinner size={14} />}
        <span className="truncate">{status}</span>
      </span>
    </div>
  )
}
