import { NameDialog } from '@memomori-app/shade/core/components/molecules/name-dialog'
import { stripExtension } from '@memomori-app/shade/core/utils/path'

function composeFileName(name: string, extension: string) {
  if (name.toLowerCase().endsWith(extension.toLowerCase())) return name
  return `${name}${extension}`
}

export function CreateFileDialog({
  title,
  extension,
  defaultFileName,
  fieldError = null,
  pending = false,
  onSubmit,
  onClose,
}: {
  title: string
  extension: string
  defaultFileName: string
  fieldError?: string | null
  pending?: boolean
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
      onSubmit={(name) => onSubmit(composeFileName(name, extension))}
    />
  )
}
