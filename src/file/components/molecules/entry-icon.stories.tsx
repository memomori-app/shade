import type { Meta, StoryObj } from '@storybook/react-vite'
import { EntryIcon } from '@memomori-app/shade/file/components/molecules/entry-icon'
import {
  fileEntry,
  directoryEntryFixture,
} from '@memomori-app/shade/file/test-fixtures/list-entry'

const meta = {
  title: 'Molecules/EntryIcon',
  component: EntryIcon,
  args: { entry: fileEntry('notes.md') },
} satisfies Meta<typeof EntryIcon>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Blob: Story = { args: { entry: fileEntry('screenshot.png') } }

export const Directory: Story = {
  args: { entry: directoryEntryFixture('Projects') },
}
