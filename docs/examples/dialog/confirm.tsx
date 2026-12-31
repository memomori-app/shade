import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { ConfirmDialog } from '@memomori-app/shade/core/components/molecules/confirm-dialog'

export default function DeleteNote() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button variant="destructive" onClick={() => setOpen(true)}>
        Delete note
      </Button>
      <ConfirmDialog
        open={open}
        title="Delete the note?"
        description="You cannot undo this."
        confirmLabel="Delete"
        destructive
        onClose={() => setOpen(false)}
        onConfirm={() => setOpen(false)}
      />
    </>
  )
}
