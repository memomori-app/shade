import { FolderInput, Trash2 } from 'lucide-react'
import { PathBar } from '@memomori-app/shade/file/components/organisms/path-bar'
import { useToast } from '@memomori-app/shade/core/state/contexts/toast-context'

const path = [
  { label: 'Files', href: '#files' },
  { label: 'Garden', href: '#garden' },
  { label: 'Beds', href: '#beds' },
]

export default function FolderBar() {
  const { toast } = useToast()

  return (
    <div className="w-full">
      <PathBar
        path={path}
        menu={[
          {
            key: 'move',
            label: 'Move',
            icon: <FolderInput size={16} />,
            onClick: () => toast('Move'),
          },
          {
            key: 'delete',
            label: 'Delete',
            icon: <Trash2 size={16} />,
            danger: true,
            onClick: () => toast('Delete'),
          },
        ]}
      />
    </div>
  )
}
