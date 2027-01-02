import { Download, File } from 'lucide-react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'

export function NotebookFiles({
  read = [],
  made = [],
  seconds,
  redraws = false,
  onOpen,
  onDownload,
}: {
  read?: readonly string[]
  made?: readonly string[]
  seconds?: number
  redraws?: boolean
  onOpen?: (path: string) => void
  onDownload?: (path: string) => void
}) {
  if (read.length === 0 && made.length === 0 && seconds === undefined)
    return null
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
      {read.map((path) => (
        <Button
          key={path}
          size="sm"
          variant="outline"
          icon={<File />}
          title={
            redraws
              ? `This cell reads ${path}. Edit it and the cell runs again.`
              : `This cell reads ${path}`
          }
          onClick={() => onOpen?.(path)}
        >
          {path}
        </Button>
      ))}
      {made.map((path) => (
        <Button
          key={path}
          size="sm"
          variant="outline"
          icon={<Download />}
          title={`Download ${path}, which this cell made`}
          onClick={() => onDownload?.(path)}
        >
          {path}
        </Button>
      ))}
      {seconds !== undefined && <span>{seconds.toFixed(1)} s</span>}
    </div>
  )
}
