import { useState, type ReactNode } from 'react'
import { Button } from '@memomori-app/shade/native/components/atoms/button'
import { Dialog } from '@memomori-app/shade/native/components/atoms/dialog'
import { Stack } from '@memomori-app/shade/native/components/atoms/stack'
import { TextField } from '@memomori-app/shade/native/components/atoms/text-field'
import { Field } from '@memomori-app/shade/native/components/molecules/field'

export function NameDialog({
  open,
  title,
  label,
  placeholder,
  defaultValue = '',
  suffix,
  maxLength,
  submitLabel = 'Create',
  pending = false,
  fieldError = null,
  onSubmit,
  onClose,
}: {
  open: boolean
  title: string
  label?: string
  placeholder?: string
  defaultValue?: string
  suffix?: ReactNode
  maxLength?: number
  submitLabel?: string
  pending?: boolean
  fieldError?: string | null
  onSubmit: (name: string) => void
  onClose: () => void
}) {
  const [name, setName] = useState(defaultValue)

  const [sync, setSync] = useState({ open, defaultValue })
  if (sync.open !== open || sync.defaultValue !== defaultValue) {
    setSync({ open, defaultValue })
    if (open) setName(defaultValue)
  }

  const trimmed = name.trim()
  const submit = () => {
    if (trimmed && !pending) onSubmit(trimmed)
  }

  return (
    <Dialog open={open} title={title} onClose={onClose}>
      <Field label={label ?? title} labelHidden={!label} error={fieldError}>
        <TextField
          value={name}
          onChangeText={setName}
          placeholder={placeholder}
          maxLength={maxLength}
          autoFocus
          selectTextOnFocus
          readOnly={pending}
          returnKeyType="done"
          submitBehavior="submit"
          onSubmitEditing={submit}
          suffix={suffix}
        />
      </Field>
      <Stack gap={2}>
        <Button
          size="touch"
          disabled={!trimmed}
          pending={pending}
          onPress={submit}
        >
          {submitLabel}
        </Button>
        <Button variant="ghost" size="touch" onPress={onClose}>
          Cancel
        </Button>
      </Stack>
    </Dialog>
  )
}
