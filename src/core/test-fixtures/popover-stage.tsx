import { useState, type ReactNode } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'

export function PopoverStage({
  label,
  children,
}: {
  label: string
  children: (close: () => void) => ReactNode
}) {
  const [open, setOpen] = useState(true)
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        {label}
      </Button>
      {open && children(() => setOpen(false))}
    </>
  )
}
