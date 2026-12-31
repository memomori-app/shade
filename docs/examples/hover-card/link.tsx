import { useState } from 'react'
import { HoverCard } from '@memomori-app/shade/core/components/atoms/hover-card'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

export default function LinkWithCard() {
  const [link, setLink] = useState<HTMLAnchorElement | null>(null)
  const [open, setOpen] = useState(false)

  return (
    <Text>
      Point at{' '}
      <a
        ref={setLink}
        href="#plan"
        className="underline underline-offset-4"
        onPointerEnter={() => setOpen(true)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
      >
        the plan
      </a>{' '}
      to read it.
      <HoverCard
        open={open && link !== null}
        anchor={link}
        onClose={() => setOpen(false)}
        onPointerLeave={() => setOpen(false)}
      >
        <div className="p-4">
          <Text>Water the ferns on Monday, Wednesday and Friday.</Text>
        </div>
      </HoverCard>
    </Text>
  )
}
