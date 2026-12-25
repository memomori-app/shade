import { useRef, useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Field } from '@memomori-app/shade/core/components/molecules/field'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@memomori-app/shade/core/components/atoms/dialog'
import { TextField } from '@memomori-app/shade/core/components/atoms/text-field'
import { useHeldWhileClosed } from '@memomori-app/shade/core/hooks/use-held-while-closed'

export function ConfirmDialog({
  open,
  title: titleProp,
  description: descriptionProp,
  confirmLabel: confirmLabelProp = 'Continue',
  destructive: destructiveProp = false,
  requireText: requireTextProp,
  alternative,
  initialFocus,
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
  initialFocus?: 'confirm'
  pending?: boolean
  onClose: () => void
  onConfirm: () => void
}) {
  const title = useHeldWhileClosed(open, titleProp)
  const description = useHeldWhileClosed(open, descriptionProp)
  const confirmLabel = useHeldWhileClosed(open, confirmLabelProp)
  const destructive = useHeldWhileClosed(open, destructiveProp)
  const requireText = useHeldWhileClosed(open, requireTextProp)
  const [confirmationValue, setConfirmationValue] = useState('')
  const confirmRef = useRef<HTMLButtonElement>(null)

  const [sync, setSync] = useState({ open, requireText })
  if (sync.open !== open || sync.requireText !== requireText) {
    setSync({ open, requireText })
    if (open) setConfirmationValue('')
  }

  const confirmationMatches =
    !requireText || confirmationValue.trim() === requireText

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !pending) onClose()
      }}
    >
      <DialogContent
        size="md"
        initialFocus={initialFocus === 'confirm' ? confirmRef : undefined}
      >
        <div className="mb-3">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
          </DialogHeader>
        </div>
        <DialogDescription>{description}</DialogDescription>
        <form
          className="mt-4 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            onConfirm()
          }}
        >
          {requireText && (
            <Field
              label={
                <>
                  Type <strong>{requireText}</strong> to confirm
                </>
              }
            >
              <TextField
                value={confirmationValue}
                onChange={(e) => setConfirmationValue(e.target.value)}
                autoFocus
              />
            </Field>
          )}
          <DialogFooter>
            <Button
              variant="ghost"
              size="sm"
              type="button"
              disabled={pending}
              onClick={onClose}
            >
              Cancel
            </Button>
            {alternative && (
              <Button
                variant="ghost"
                size="sm"
                type="button"
                disabled={pending}
                onClick={alternative.onSelect}
              >
                {alternative.label}
              </Button>
            )}
            <Button
              ref={confirmRef}
              variant={destructive ? 'destructive' : 'default'}
              size="sm"
              type="submit"
              pending={pending}
              disabled={!confirmationMatches}
            >
              {confirmLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
