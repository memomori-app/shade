import type { ReactNode } from 'react'
import { NameDialog } from '@memomori-app/shade/core/components/molecules/name-dialog'
import {
  stripExtension,
  withExtension,
} from '@memomori-app/shade/core/utils/path'

export function CreateFileDialog({
  title,
  extension,
  defaultFileName,
  fieldError = null,
  pending = false,
  children,
  onSubmit,
  onClose,
}: {
  title: string
  extension: string
  defaultFileName: string
  fieldError?: string | null
  pending?: boolean
  children?: ReactNode
  onSubmit: (fileName: string) => void
  onClose: () => void
}) {
  return (
    <NameDialog
      open
      title={title}
      label="Filename"
      placeholder="File name"
      defaultValue={stripExtension(defaultFileName)}
      suffix={extension}
      pending={pending}
      fieldError={fieldError}
      onClose={onClose}
      onSubmit={(name) => onSubmit(withExtension(name, extension))}
    >
      {children}
    </NameDialog>
  )
}
