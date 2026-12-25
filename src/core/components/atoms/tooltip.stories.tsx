import type { Meta, StoryObj } from '@storybook/react-vite'
import { Copy, Pencil, Trash2 } from 'lucide-react'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@memomori-app/shade/core/components/atoms/tooltip'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'

const meta = {
  title: 'Atoms/Tooltip',
  component: Tooltip,
  args: {
    children: (
      <>
        <TooltipTrigger render={<Button variant="outline" size="sm" />}>
          Move
        </TooltipTrigger>
        <TooltipContent>Move to another folder</TooltipContent>
      </>
    ),
  },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof Tooltip>

export default meta
type Story = StoryObj<typeof meta>

export const OnHover: Story = {}
export const Open: Story = { args: { defaultOpen: true } }

const actions = [
  { label: 'Rename', Icon: Pencil },
  { label: 'Copy', Icon: Copy },
  { label: 'Delete', Icon: Trash2 },
]

export const Toolbar: Story = {
  render: () => (
    <TooltipProvider>
      <Flex gap={1}>
        {actions.map(({ label, Icon }) => (
          <Tooltip key={label}>
            <TooltipTrigger render={<IconButton label={label} />}>
              <Icon />
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
          </Tooltip>
        ))}
      </Flex>
    </TooltipProvider>
  ),
}
