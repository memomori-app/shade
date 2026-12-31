import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { ConfirmDialog } from '@memomori-app/shade/core/components/molecules/confirm-dialog'

export default function CloseNote() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Close the note
      </Button>
      <ConfirmDialog
        open={open}
        title="Save your changes to Ferns?"
        description="You lose them if you close without saving."
        confirmLabel="Save"
        alternative={{ label: 'Don’t save', onSelect: close }}
        initialFocus="confirm"
        onClose={close}
        onConfirm={close}
      />
    </>
  )
}
