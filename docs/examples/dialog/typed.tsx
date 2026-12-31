import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { ConfirmDialog } from '@memomori-app/shade/core/components/molecules/confirm-dialog'

export default function DeleteGarden() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <>
      <Button variant="destructive" onClick={() => setOpen(true)}>
        Delete garden
      </Button>
      <ConfirmDialog
        open={open}
        title="Delete the garden and its 240 notes?"
        description="You cannot undo this."
        confirmLabel="Delete garden"
        requireText="garden"
        destructive
        onClose={close}
        onConfirm={close}
      />
    </>
  )
}
