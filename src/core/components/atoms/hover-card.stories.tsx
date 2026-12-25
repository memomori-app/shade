import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { HoverCard } from '@memomori-app/shade/core/components/atoms/hover-card'

function LinkWithCard({ text }: { text: string }) {
  const [link, setLink] = useState<HTMLAnchorElement | null>(null)
  const [open, setOpen] = useState(true)
  return (
    <p>
      Red Fuji came home today. Hover{' '}
      <a
        ref={setLink}
        href="#plan"
        className="underline"
        onPointerEnter={() => setOpen(true)}
        onFocus={() => setOpen(true)}
      >
        the plan
      </a>{' '}
      to see where it hangs.
      <HoverCard
        open={open && link !== null}
        anchor={link}
        onClose={() => setOpen(false)}
        onPointerLeave={() => setOpen(false)}
      >
        <p className="max-h-64 overflow-y-auto p-3 text-sm">{text}</p>
      </HoverCard>
    </p>
  )
}

const meta = {
  title: 'Atoms/HoverCard',
  component: LinkWithCard,
  args: { text: 'Hang the prints in the order Hokusai numbered them.' },
} satisfies Meta<typeof LinkWithCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const LongContent: Story = {
  args: { text: 'Thirty-six Views of Mount Fuji. '.repeat(40) },
}
