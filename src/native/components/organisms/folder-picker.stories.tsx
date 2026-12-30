import type { Meta, StoryObj } from '@storybook/react-vite'
import FolderPlus from 'lucide-react-native/icons/folder-plus'
import { fn } from 'storybook/test'
import { Message } from '@memomori-app/shade/native/components/atoms/message'
import { FolderPicker } from '@memomori-app/shade/native/components/organisms/folder-picker'

const meta = {
  title: 'Organisms/FolderPicker',
  component: FolderPicker,
  args: {
    open: true,
    title: 'Move “ferns.md”',
    label: 'Find a folder',
    placeholder: 'Find a folder',
    query: '',
    tree: true,
    rows: [
      { id: 'garden', label: 'Garden', depth: 0, expanded: true },
      {
        id: 'garden/beds',
        label: 'Beds',
        depth: 1,
        expanded: true,
        disabled: true,
        tag: 'current',
      },
      { id: 'garden/beds/north', label: 'North', depth: 2, expanded: false },
      { id: 'kitchen', label: 'Kitchen', depth: 0, expanded: false },
    ],
    onQueryChange: fn(),
    onPick: fn(),
    onToggle: fn(),
    onClose: fn(),
  },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof FolderPicker>

export default meta
type Story = StoryObj<typeof meta>

export const Tree: Story = {}

export const Results: Story = {
  args: {
    tree: false,
    query: 'be',
    rows: [
      { id: 'garden/beds', label: 'Beds', detail: 'Garden' },
      {
        id: 'new',
        label: 'New folder “be”',
        detail: 'in Garden',
        Icon: FolderPlus,
      },
    ],
  },
}

export const Picked: Story = {
  args: {
    rows: [
      { id: 'garden', label: 'Garden', expanded: false },
      { id: 'kitchen', label: 'Kitchen', expanded: false, busy: true },
    ],
  },
}

export const Empty: Story = {
  args: {
    rows: [],
    query: 'giraffe',
    children: <Message title="No matches." />,
  },
}
