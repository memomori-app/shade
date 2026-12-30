import { useId } from 'react'
import { clsx } from 'clsx'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { ShortcutKeys } from '@memomori-app/shade/core/components/molecules/shortcut-keys'
import { ShortcutRecorder } from '@memomori-app/shade/core/components/molecules/shortcut-recorder'
import { shortcutKeys } from '@memomori-app/shade/core/lib/shortcuts'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { TextLink } from '@memomori-app/shade/core/components/atoms/text-link'

function spoken(keys: readonly string[]): string {
  return keys.map((combo) => shortcutKeys(combo).join(' ')).join(' or ')
}

export function ShortcutBindingRow({
  label,
  keys,
  defaults,
  message,
  recording,
  onRecordingChange,
  onRecord,
  onReset,
  onUndo,
}: {
  label: string
  keys: readonly string[]
  defaults: readonly string[]
  message?: string
  recording: boolean
  onRecordingChange: (recording: boolean) => void
  onRecord: (combo: string) => void
  onReset: () => void
  onUndo?: () => void
}) {
  const id = useId()
  const customized =
    keys.length !== defaults.length ||
    keys.some((combo, index) => combo !== defaults[index])

  return (
    <Stack role="group" aria-labelledby={id} gap={1}>
      <div className="flex min-h-10 items-center justify-between gap-2 sm:gap-4">
        <span id={id} className="min-w-0">
          {label}
        </span>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 max-sm:max-w-3/5">
          {customized && (
            <Button
              variant="ghost"
              size="sm"
              aria-label={
                defaults.length === 0
                  ? `Reset ${label}`
                  : `Reset ${label} to ${spoken(defaults)}`
              }
              onClick={onReset}
            >
              Reset to
              <ShortcutKeys keys={defaults} />
            </Button>
          )}
          <ShortcutRecorder
            label={label}
            keys={keys}
            recording={recording}
            onRecordingChange={onRecordingChange}
            onRecord={onRecord}
          />
        </div>
      </div>
      {message && (
        <p
          role="status"
          className={clsx('text-sm text-muted', recording && 'invisible')}
        >
          {message}
          {onUndo && (
            <>
              {' '}
              <TextLink inline onClick={onUndo}>
                Undo
              </TextLink>
            </>
          )}
        </p>
      )}
    </Stack>
  )
}
