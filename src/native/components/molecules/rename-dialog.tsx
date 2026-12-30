import {
  getBaseName,
  getExtension,
  stripExtension,
} from '@memomori-app/shade/core/utils/path'
import { NameDialog } from '@memomori-app/shade/native/components/molecules/name-dialog'

export function RenameDialog({
  open,
  name,
  keepExtension = false,
  title = 'Rename',
  submitLabel = 'Rename',
  pending,
  fieldError,
  onSubmit,
  onClose,
}: {
  open: boolean
  name: string
  keepExtension?: boolean
  title?: string
  submitLabel?: string
  pending?: boolean
  fieldError?: string | null
  onSubmit: (name: string) => void
  onClose: () => void
}) {
  const base = keepExtension ? getBaseName(name) : name
  const extension = keepExtension ? getExtension(base) : ''
  const original = keepExtension ? stripExtension(base) : base

  return (
    <NameDialog
      open={open}
      title={title}
      defaultValue={original}
      suffix={extension || undefined}
      submitLabel={submitLabel}
      pending={pending}
      fieldError={fieldError}
      onSubmit={(next) => {
        if (next === original) onClose()
        else onSubmit(next + extension)
      }}
      onClose={onClose}
    />
  )
}
