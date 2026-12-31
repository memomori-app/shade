import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@memomori-app/shade/core/components/atoms/dialog'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'

const sizes = ['sm', 'md', 'default', 'wide', 'full'] as const

export default function Sizes() {
  const [open, setOpen] = useState(false)
  const [size, setSize] = useState<(typeof sizes)[number]>('sm')

  return (
    <Flex justify="center" gap={2} wrap>
      {sizes.map((name) => (
        <Button
          key={name}
          variant="outline"
          size="sm"
          onClick={() => {
            setSize(name)
            setOpen(true)
          }}
        >
          {name}
        </Button>
      ))}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent size={size}>
          <div className={size === 'wide' ? 'p-6' : undefined}>
            <DialogHeader>
              <DialogTitle>{size}</DialogTitle>
              <DialogDescription>Press Escape to close.</DialogDescription>
            </DialogHeader>
          </div>
        </DialogContent>
      </Dialog>
    </Flex>
  )
}
