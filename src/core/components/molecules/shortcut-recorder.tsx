import { useEffect } from 'react'
import { clsx } from 'clsx'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { ShortcutKeys } from '@memomori-app/shade/core/components/molecules/shortcut-keys'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import { comboFromEvent } from '@memomori-app/shade/core/lib/shortcuts'

export function ShortcutRecorder({
  label,
  keys,
  recording,
  onRecordingChange,
  onRecord,
}: {
  label: string
  keys: readonly string[]
  recording: boolean
  onRecordingChange: (recording: boolean) => void
  onRecord: (combo: string) => void
}) {
  const record = useLatest(onRecord)
  const stop = useLatest(() => onRecordingChange(false))

  useEffect(() => {
    if (!recording) return
    function handleKeyDown(event: KeyboardEvent) {
      event.preventDefault()
      event.stopImmediatePropagation()
      if (event.key === 'Escape') {
        stop.current()
        return
      }
      const combo = comboFromEvent(event)
      if (!combo) return
      stop.current()
      record.current(combo)
    }
    window.addEventListener('keydown', handleKeyDown, true)
    return () => window.removeEventListener('keydown', handleKeyDown, true)
  }, [recording, record, stop])

  return (
    <IconButton
      size="sm"
      edge="end"
      active={recording}
      label={recording ? `Press keys for ${label}` : `Change keys for ${label}`}
      aria-pressed={recording}
      onClick={() => onRecordingChange(!recording)}
      onBlur={() => onRecordingChange(false)}
    >
      <span className="grid items-center justify-items-end *:[grid-area:1/1]">
        <span
          className={clsx(
            'flex items-center gap-1.5 px-1.5',
            !recording && 'invisible',
          )}
        >
          <span aria-hidden className="size-2 rounded-full bg-danger-solid" />
          Recording
        </span>
        <span className={clsx(recording && 'invisible')}>
          {keys.length === 0 ? (
            <span className="text-muted italic">None</span>
          ) : (
            <ShortcutKeys keys={keys} />
          )}
        </span>
      </span>
    </IconButton>
  )
}
