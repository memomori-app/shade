import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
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
    labels: {
      loading: 'Loading directory',
      error: {
        title: 'Couldn’t load this directory.',
        description: 'Check your connection and try again.',
      },
      count: (count: number) => (count === 1 ? '1 item' : `${count} items`),
    },
    listing: 'photos',
    ready: true,
    list: {
      selected: new Set<string>(),
      selecting: false,
      onOpen: fn(),
      getActions: () => [],
      onToggleSelect: fn(),
    },
    entries: [
      directoryEntryFixture('photos/2024'),
      fileEntry('photos/beach.jpg'),
      fileEntry('photos/captions.txt'),
    ],
    selection: { count: 0, onClear: fn(), actions: [] },
    sort: { field: 'updated_at', direction: 'desc', onSort: fn() },
    emptyState: <Message title="This directory is empty." />,
  },
  globals: { viewport: { value: 'laptop', isRotated: false } },
  decorators: [
    (Story) => (
      <div className="lg:px-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FileListing>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const OnAPhone: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
}
export const Grid: Story = { args: { viewMode: 'grid' } }
export const Loading: Story = {
  args: { entries: [], isLoading: true, ready: false },
}
export const Empty: Story = { args: { entries: [] } }
export const Failed: Story = {
  args: { entries: [], isError: true, onRetry: fn() },
}
export const LoadingAnother: Story = {
  args: { isPlaceholder: true, ready: false },
}

const besideANote = {
  ...meta.args.list,
  narrow: true,
  openPath: 'photos/captions.txt',
}

export const Narrow: Story = {
  args: { list: besideANote },
  decorators: [
    (Story) => (
      <div className="w-75">
        <Story />
      </div>
    ),
  ],
}

export const Uploading: Story = {
  args: {
    list: {
      ...meta.args.list,
      uploads: new Map([
        ['photos/2024', { percent: 36, count: 2 }],
        ['receipt.pdf', { percent: 60 }],
      ]),
    },
  },
}
