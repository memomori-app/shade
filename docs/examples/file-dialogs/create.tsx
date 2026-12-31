import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { CreateFileDialog } from '@memomori-app/shade/file/components/molecules/create-file-dialog'
import { useToast } from '@memomori-app/shade/core/state/contexts/toast-context'

export default function NewNote() {
  const { toast } = useToast()
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        New note
      </Button>
      {open && (
        <CreateFileDialog
          title="New note"
          extension=".md"
          defaultFileName="untitled.md"
          onSubmit={(fileName) => {
            toast(`Made ${fileName}`)
            setOpen(false)
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}
