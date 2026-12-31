import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@memomori-app/shade/core/components/atoms/dialog'
import { TextField } from '@memomori-app/shade/core/components/atoms/text-field'
import { Field } from '@memomori-app/shade/core/components/molecules/field'

export default function RenameNote() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('Garden')

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Rename “{name}”
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent size="md">
          <DialogHeader>
            <DialogTitle>Rename the note</DialogTitle>
            <DialogDescription>Links to it change too.</DialogDescription>
          </DialogHeader>
          <Field label="Name">
            <TextField
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </Field>
          <DialogFooter>
            <Button size="sm" onClick={() => setOpen(false)}>
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
