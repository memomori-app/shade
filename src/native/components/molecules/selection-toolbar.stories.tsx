import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { SelectionToolbar } from '@memomori-app/shade/native/components/molecules/selection-toolbar'
import {
  copyLinkAction,
  deleteAction,
  downloadAction,
  moveAction,
} from '@memomori-app/shade/native/lib/entry-actions'

const meta = {
  title: 'Molecules/SelectionToolbar',
  component: SelectionToolbar,
  args: {
    count: 3,
    onClear: fn(),
    onToggleSelectAll: fn(),
    actions: [moveAction(fn()), downloadAction(fn()), deleteAction(fn())],
  },
} satisfies Meta<typeof SelectionToolbar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Overflowing: Story = {
  args: {
    actions: [
      moveAction(fn()),
      downloadAction(fn()),
      copyLinkAction(fn()),
      deleteAction(fn()),
    ],
  },
}

export const Pending: Story = {
  args: {
    allSelected: true,
    actions: [{ ...moveAction(fn()), pending: true }, deleteAction(fn(), true)],
  },
}
