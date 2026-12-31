import { FolderPlus, Upload } from 'lucide-react'
import { Center } from '@memomori-app/shade/core/components/atoms/center'
import { ActionContextMenu } from '@memomori-app/shade/core/components/molecules/action-context-menu'
import { useToast } from '@memomori-app/shade/core/state/contexts/toast-context'

export default function FolderMenu() {
  const { toast } = useToast()

  return (
    <ActionContextMenu
      actions={[
        {
          key: 'upload',
          label: 'Upload a file',
          icon: <Upload size={16} />,
          onClick: () => toast('Upload'),
        },
        {
          key: 'folder',
          label: 'New folder',
          icon: <FolderPlus size={16} />,
          onClick: () => toast('New folder'),
        },
      ]}
    >
      <div className="flex h-32 w-72 rounded-lg border border-dashed border-line-strong text-sm text-muted">
        <Center fill>Right-click here</Center>
      </div>
    </ActionContextMenu>
  )
}
