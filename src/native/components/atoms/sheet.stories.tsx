import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import Copy from 'lucide-react-native/icons/copy'
import Pencil from 'lucide-react-native/icons/pencil'
import { Button } from '@memomori-app/shade/native/components/atoms/button'
import {
  Sheet,
  SheetItem,
} from '@memomori-app/shade/native/components/atoms/sheet'
import { fn } from 'storybook/test'

const meta = {
  title: 'Atoms/Sheet',
  component: Sheet,
  args: { open: true, title: 'ferns.md', onClose: fn(), children: null },
  render: function Render(args) {
    const [open, setOpen] = useState(args.open)
    return (
      <>
        <Button onPress={() => setOpen(true)}>Open</Button>
        <Sheet {...args} open={open} onClose={() => setOpen(false)}>
          <SheetItem label="Rename" Icon={Pencil} onPress={fn()} />
          <SheetItem label="Duplicate" Icon={Copy} onPress={fn()} />
          <SheetItem label="Share" disabled onPress={fn()} />
        </Sheet>
      </>
    )
  },
} satisfies Meta<typeof Sheet>

export default meta
type Story = StoryObj<typeof meta>

export const Bottom: Story = {}
export const Left: Story = { args: { side: 'left' } }
export const Right: Story = { args: { side: 'right' } }
