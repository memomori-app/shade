import { useState } from 'react'
import { useHeldWhileClosed } from '@memomori-app/shade/core/hooks/use-held-while-closed'
import { Button } from '@memomori-app/shade/native/components/atoms/button'
import { Dialog } from '@memomori-app/shade/native/components/atoms/dialog'
import { Stack } from '@memomori-app/shade/native/components/atoms/stack'
import { TextField } from '@memomori-app/shade/native/components/atoms/text-field'
import { Field } from '@memomori-app/shade/native/components/molecules/field'

export function ConfirmDialog({
  open,
  title: titleProp,
  description: descriptionProp,
  confirmLabel: confirmLabelProp = 'Continue',
  destructive: destructiveProp = false,
  requireText: requireTextProp,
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
  const title = useHeldWhileClosed(open, titleProp)
  const description = useHeldWhileClosed(open, descriptionProp)
  const confirmLabel = useHeldWhileClosed(open, confirmLabelProp)
  const destructive = useHeldWhileClosed(open, destructiveProp)
  const requireText = useHeldWhileClosed(open, requireTextProp)
  const [typed, setTyped] = useState('')

  const [sync, setSync] = useState({ open, requireText })
  if (sync.open !== open || sync.requireText !== requireText) {
    setSync({ open, requireText })
    if (open) setTyped('')
  }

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
