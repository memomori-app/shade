import type { Meta, StoryObj } from '@storybook/react-vite'
import Star from 'lucide-react-native/icons/star'
import { Image, View } from 'react-native'
import { fn } from 'storybook/test'
import {
  directoryEntryFixture,
  fileEntry,
} from '@memomori-app/shade/file/test-fixtures/list-entry'
import { Message } from '@memomori-app/shade/native/components/atoms/message'
import { FileListing } from '@memomori-app/shade/native/components/organisms/file-listing'
import {
  deleteAction,
  moveAction,
  renameAction,
} from '@memomori-app/shade/native/lib/entry-actions'

const PICTURE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 2 2'%3E%3Cpath fill='%2389b' d='M0 0h2v1H0z'/%3E%3Cpath fill='%23cb8' d='M0 1h2v1H0z'/%3E%3C/svg%3E"

const meta = {
  title: 'Organisms/FileListing',
  component: FileListing,
  args: {
    listing: 'photos',
    labels: {
      loading: 'Loading directory',
      error: {
        title: 'Couldn’t load this directory.',
        description: 'Check your connection and try again.',
      },
    },
    entries: [
      directoryEntryFixture('photos/2024'),
      fileEntry('photos/beach.jpg', { size: 3_400_000 }),
      fileEntry('photos/captions.txt'),
      fileEntry(
        'photos/a very long name that does not fit on one line of a phone.md',
      ),
      fileEntry('photos/budget.csv'),
    ],
    selected: new Set<string>(),
    onOpen: fn(),
    onToggleSelect: fn(),
    getActions: () => [
      renameAction(fn()),
      moveAction(fn()),
      deleteAction(fn()),
    ],
    renderMark: (entry) =>
      entry.path === 'photos/beach.jpg' ? (
        <Star size={14} color="#d08700" />
      ) : null,
    renderThumbnail: (entry) =>
      entry.path === 'photos/beach.jpg' ? (
        <Image
          source={{ uri: PICTURE }}
          style={{ width: '100%', height: '100%' }}
        />
      ) : null,
    emptyState: <Message title="This directory is empty." />,
  },
  argTypes: {
    emptyState: { control: false },
    header: { control: false },
  },
  parameters: { layout: 'fullscreen' },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  decorators: [
    (Story) => (
      <View style={{ height: 560 }}>
        <Story />
      </View>
    ),
  ],
} satisfies Meta<typeof FileListing>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Grid: Story = { args: { viewMode: 'grid' } }

const selected = new Set([
  'directory:dir-photos/2024',
  'file:file-photos/beach.jpg',
])

export const Selecting: Story = { args: { selected } }
export const SelectingInGrid: Story = { args: { selected, viewMode: 'grid' } }
export const WithLocations: Story = { args: { showLocation: true } }
export const Loading: Story = { args: { entries: [], isLoading: true } }
export const Empty: Story = { args: { entries: [] } }
export const Failed: Story = {
  args: { entries: [], isError: true, onRetry: fn() },
}
export const LoadingAnother: Story = {
  args: { isPlaceholder: true, ready: false },
}
export const LoadingMore: Story = {
  args: {
    pagination: {
      hasNextPage: true,
      isFetchingNextPage: true,
      onLoadMore: fn(),
    },
  },
}
