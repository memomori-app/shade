import { useRef, useState } from 'react'
import { Lock, LockOpen } from 'lucide-react'
import { Bubble } from '@memomori-app/shade/core/components/atoms/bubble'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'

export default function LockedNote() {
  const lock = useRef<HTMLButtonElement>(null)
  const [locked, setLocked] = useState(true)
  const [open, setOpen] = useState(false)

  function toggle() {
    setLocked(!locked)
    setOpen(false)
  }

  return (
    <Flex align="center" gap={4}>
      <Button
        variant="outline"
        disabled={!locked}
        onClick={() => setOpen(true)}
      >
        Type
      </Button>
      <IconButton
        ref={lock}
        label={locked ? 'Unlock' : 'Lock'}
        onClick={toggle}
      >
        {locked ? <Lock /> : <LockOpen />}
      </IconButton>
      <Bubble
        open={open}
        anchor={lock}
        duration={5000}
        action={{ label: 'Unlock', onClick: toggle }}
        onClose={() => setOpen(false)}
      >
        This note is locked
      </Bubble>
    </Flex>
  )
}
