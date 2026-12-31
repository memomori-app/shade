import { useState } from 'react'
import { FolderPlus, NotepadText, Plus } from 'lucide-react'
import { FloatingMenu } from '@memomori-app/shade/core/components/molecules/floating-menu'

export default function Create() {
  const [open, setOpen] = useState(false)

  return (
    <div className="flex h-full flex-col justify-end overflow-hidden">
      <FloatingMenu
        label="Create"
        icon={<Plus />}
        open={open}
        onOpenChange={setOpen}
        actions={[
          { label: 'Note', icon: NotepadText, onClick: () => setOpen(false) },
          { label: 'Folder', icon: FolderPlus, onClick: () => setOpen(false) },
        ]}
      />
    </div>
  )
}
