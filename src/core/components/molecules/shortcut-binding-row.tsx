import { useId } from 'react'
import { clsx } from 'clsx'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { ShortcutKeys } from '@memomori-app/shade/core/components/molecules/shortcut-keys'
import { ShortcutRecorder } from '@memomori-app/shade/core/components/molecules/shortcut-recorder'
import { shortcutKeys } from '@memomori-app/shade/core/lib/shortcuts'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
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
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <span id={id} className="font-medium">
          {label}
        </span>
        <Flex align="center" gap={2} wrap>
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
        </Flex>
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
