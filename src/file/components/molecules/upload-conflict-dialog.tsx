import { FileConflictDialog } from '@memomori-app/shade/file/components/molecules/file-conflict-dialog'

export function UploadConflictDialog({
  names,
  description = 'Choose what to do with the files below. Keep both adds a number to each new filename. Replace overwrites the existing file.',
  onChoose,
}: {
  names: string[]
  description?: string
  onChoose: (choice: 'rename' | 'replace' | null) => void
}) {
  return (
    <FileConflictDialog
      open={names.length > 0}
      names={names}
      title="Files already exist"
      description={description}
      cancelLabel="Skip these files"
      onChoose={onChoose}
    />
  )
}
