import { useState, type ReactNode } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Field } from '@memomori-app/shade/core/components/molecules/field'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@memomori-app/shade/core/components/atoms/dialog'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { TextField } from '@memomori-app/shade/core/components/atoms/text-field'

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
  children,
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
  children?: ReactNode
  onSubmit: (name: string) => void
  onClose: () => void
}) {
  const [name, setName] = useState(defaultValue)

  const [sync, setSync] = useState({ open, defaultValue })
  if (sync.open !== open || sync.defaultValue !== defaultValue) {
    setSync({ open, defaultValue })
    if (open) setName(defaultValue)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <Stack
          as="form"
          gap={4}
          onSubmit={(e) => {
            e.preventDefault()
            const trimmed = name.trim()
            if (trimmed) onSubmit(trimmed)
          }}
        >
          <Field label={label ?? title} labelHidden={!label} error={fieldError}>
            <TextField
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={placeholder}
              maxLength={maxLength}
              autoFocus
              readOnly={pending}
              suffix={suffix}
            />
          </Field>
          {children}
          <DialogFooter>
            <Button variant="ghost" size="sm" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button
              size="sm"
              type="submit"
              disabled={!name.trim()}
              pending={pending}
            >
              {submitLabel}
            </Button>
          </DialogFooter>
        </Stack>
      </DialogContent>
    </Dialog>
  )
}
