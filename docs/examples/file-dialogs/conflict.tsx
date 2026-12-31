import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { FileConflictDialog } from '@memomori-app/shade/file/components/molecules/file-conflict-dialog'

export default function NameTaken() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Upload ferns.md
      </Button>
      <FileConflictDialog
        open={open}
        names={['ferns.md']}
        title="This file already exists"
        description="Keep both files, or replace the one you have."
        cancelLabel="Cancel"
        onChoose={() => setOpen(false)}
      />
    </>
  )
}
