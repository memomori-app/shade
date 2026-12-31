import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { ConfirmDialog } from '@memomori-app/shade/core/components/molecules/confirm-dialog'

export default function DeleteNotes() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button variant="destructive" onClick={() => setOpen(true)}>
        Delete all notes
      </Button>
      <ConfirmDialog
        open={open}
        title="Delete all 12 notes?"
        description="You cannot undo this."
        confirmLabel="Delete all notes"
        destructive
        onClose={() => setOpen(false)}
        onConfirm={() => setOpen(false)}
      />
    </>
  )
}
