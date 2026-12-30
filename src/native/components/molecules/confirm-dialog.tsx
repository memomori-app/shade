import { useState } from 'react'
import { useResetOn } from '@memomori-app/shade/core/hooks/use-reset-on'
import { Button } from '@memomori-app/shade/native/components/atoms/button'
import { Dialog } from '@memomori-app/shade/native/components/atoms/dialog'
import { Stack } from '@memomori-app/shade/native/components/atoms/stack'
import { TextField } from '@memomori-app/shade/native/components/atoms/text-field'
import { Field } from '@memomori-app/shade/native/components/molecules/field'

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Continue',
  destructive = false,
  requireText,
  alternative,
  pending = false,
  onClose,
  onConfirm,
}: {
  open: boolean
  title: string
  description: string
  confirmLabel?: string
  destructive?: boolean
  requireText?: string
  alternative?: { label: string; onSelect: () => void }
  pending?: boolean
  onClose: () => void
  onConfirm: () => void
}) {
  const [typed, setTyped] = useState('')
  useResetOn(`${open}:${requireText}`, () => {
    if (open) setTyped('')
  })

  const matches = !requireText || typed.trim() === requireText

  return (
    <Dialog
      open={open}
      title={title}
      description={description}
      onClose={() => {
        if (!pending) onClose()
      }}
    >
      {requireText && (
        <Field label={`Type ${requireText} to confirm`}>
          <TextField
            value={typed}
            onChangeText={setTyped}
            autoFocus
            autoCapitalize="none"
            autoCorrect={false}
            onSubmitEditing={() => {
              if (matches && !pending) onConfirm()
            }}
          />
        </Field>
      )}
      <Stack gap={2}>
        <Button
          variant={destructive ? 'destructive' : 'default'}
          size="touch"
          pending={pending}
          disabled={!matches}
          onPress={onConfirm}
        >
          {confirmLabel}
        </Button>
        {alternative && (
          <Button
            variant="ghost"
            size="touch"
            disabled={pending}
            onPress={alternative.onSelect}
          >
            {alternative.label}
          </Button>
        )}
        <Button
          variant="ghost"
          size="touch"
          disabled={pending}
          onPress={onClose}
        >
          Cancel
        </Button>
      </Stack>
    </Dialog>
  )
}
