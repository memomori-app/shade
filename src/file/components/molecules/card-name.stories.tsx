import type { Meta, StoryObj } from '@storybook/react-vite'
import { CardName } from '@memomori-app/shade/file/components/molecules/card-name'
import {
  fileEntry,
  directoryEntryFixture,
} from '@memomori-app/shade/file/test-fixtures/list-entry'

const meta = {
  title: 'Molecules/CardName',
  component: CardName,
  args: { entry: fileEntry('meeting-notes.md') },
  decorators: [
    (Story) => (
      <div className="w-48">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CardName>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Blob: Story = { args: { entry: fileEntry('screenshot.png') } }

export const Directory: Story = {
  args: { entry: directoryEntryFixture('Projects') },
}

export const LongName: Story = {
  args: {
    entry: fileEntry('a-very-long-file-name-that-has-to-be-truncated.md'),
  },
}

export const DeletedFile: Story = {
  args: {
    entry: fileEntry('archived-notes.md', { deletedAt: 1 }),
  },
}

export const NestedFile: Story = {
  args: { entry: fileEntry('foo/bar/baz/foo.md') },
}

export const DeletedDirectory: Story = {
  args: {
    entry: directoryEntryFixture('baz', {
      path: 'foo/bar/baz',
      deletedAt: 1,
    }),
  },
}
