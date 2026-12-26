import type { Meta, StoryObj } from '@storybook/react-vite'
import { Message } from '@memomori-app/shade/core/components/atoms/message'
import { FileListing } from '@memomori-app/shade/file/components/organisms/file-listing'
import {
  directoryEntryFixture,
  fileEntry,
} from '@memomori-app/shade/file/test-fixtures/list-entry'

const meta = {
  title: 'Organisms/FileListing',
  component: FileListing,
  args: {
    listing: 'photos',
    ready: true,
    list: {
      selected: new Set<string>(),
      selecting: false,
      onOpen: () => {},
      getActions: () => [],
      onToggleSelect: () => {},
    },
    entries: [
      directoryEntryFixture('photos/2024'),
      fileEntry('photos/beach.jpg'),
      fileEntry('photos/captions.txt'),
    ],
    selection: { count: 0, onClear: () => {}, actions: [] },
    sort: { field: 'updated_at', direction: 'desc', onSort: () => {} },
    emptyState: <Message title="This directory is empty." />,
  },
} satisfies Meta<typeof FileListing>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Grid: Story = { args: { viewMode: 'grid' } }
export const Loading: Story = {
  args: { entries: [], isLoading: true, ready: false },
}
export const Empty: Story = { args: { entries: [] } }
export const Failed: Story = {
  args: { entries: [], isError: true, onRetry: () => {} },
}
export const LoadingAnother: Story = {
  args: { isPlaceholder: true, ready: false },
}
