import { ChevronDown, File, FolderPlus, FolderUp, Upload } from 'lucide-react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { ActionMenu } from '@memomori-app/shade/core/components/molecules/action-menu'

const ICON_SIZE = 14

export function UploadToolbar({
  onUploadFile,
  onUploadDirectory,
  onNewDirectory,
}: {
  onUploadFile: () => void
  onUploadDirectory: () => void
  onNewDirectory: () => void
}) {
  const uploadActions = [
    {
      key: 'file',
      label: 'Upload file',
      icon: <File size={16} />,
      onClick: onUploadFile,
    },
    {
      key: 'directory',
      label: 'Upload directory',
      icon: <FolderUp size={16} />,
      onClick: onUploadDirectory,
    },
  ]

  return (
    <>
      <ActionMenu
        actions={uploadActions}
        title="Upload"
        trigger={<Button variant="outline" size="sm" aria-label="Upload" />}
        triggerContent={
          <>
            <Upload size={ICON_SIZE} />
            <span className="hidden sm:inline">Upload</span>
            <ChevronDown size={ICON_SIZE} />
          </>
        }
      />
      <Button
        variant="outline"
        size="sm"
        aria-label="New directory"
        onClick={onNewDirectory}
      >
        <FolderPlus size={ICON_SIZE} />
        <span className="hidden sm:inline">New directory</span>
      </Button>
    </>
  )
}
