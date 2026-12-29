import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ChevronDown, Download, Pencil, Trash2 } from 'lucide-react'
import { ActionMenu } from '@memomori-app/shade/core/components/molecules/action-menu'
import { Button } from '@memomori-app/shade/core/components/atoms/button'

const actions = [
  {
    key: 'rename',
    label: 'Rename',
    icon: <Pencil size={16} />,
    onClick: fn(),
  },
  {
    key: 'download',
    label: 'Download',
    icon: <Download size={16} />,
    onClick: fn(),
  },
  {
    key: 'delete',
    label: 'Delete',
    icon: <Trash2 size={16} />,
    onClick: fn(),
    danger: true,
    separatorBefore: true,
  },
]

const meta = {
  title: 'Molecules/ActionMenu',
  component: ActionMenu,
  args: {
    actions,
    title: 'watering.md',
    trigger: <Button variant="outline" size="sm" />,
    triggerContent: (
      <>
        Actions
        <ChevronDown size={14} />
      </>
    ),
  },
  globals: { viewport: { value: 'laptop', isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Actions' }))
  },
  argTypes: {
    actions: { control: false },
    trigger: { control: false },
    triggerContent: { control: false },
  },
} satisfies Meta<typeof ActionMenu>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const PendingAction: Story = {
  args: {
    actions: [
      { ...actions[0], pending: true },
      { ...actions[1], disabled: true },
      actions[2],
    ],
  },
}

export const SideRight: Story = { args: { side: 'right' } }

export const SheetOnAPhone: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
}
