import { useState } from 'react'
import { Copy, Pencil, Trash2 } from 'lucide-react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import {
  Sheet,
  SheetItem,
} from '@memomori-app/shade/core/components/atoms/sheet'

export default function NoteSheet() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open the sheet
      </Button>
      <Sheet
        side="right"
        open={open}
        onOpenChange={setOpen}
        title="Watering plan"
      >
        <SheetItem icon={<Pencil />} label="Rename" onClick={close} />
        <SheetItem icon={<Copy />} label="Copy" onClick={close} />
        <SheetItem icon={<Trash2 />} label="Delete" danger onClick={close} />
      </Sheet>
    </>
  )
}
