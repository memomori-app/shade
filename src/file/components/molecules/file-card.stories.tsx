import type { Decorator, Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Download, Pencil, Trash2 } from 'lucide-react'
import { FileCard } from '@memomori-app/shade/file/components/molecules/file-card'
import {
  FileListProvider,
  type FileListContextValue,
} from '@memomori-app/shade/file/state/contexts/file-list-context'
import { entryKey } from '@memomori-app/shade/file/state/domain/list-entry'
import {
  fileEntry,
  directoryEntryFixture,
} from '@memomori-app/shade/file/test-fixtures/list-entry'

const noteEntry = fileEntry('notes.md')
const photoEntry = fileEntry('sunset.png')
const folderEntry = directoryEntryFixture('Invoices')

const actions = [
  {
    key: 'edit',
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
  },
]
function withList(overrides: Partial<FileListContextValue> = {}): Decorator {
  const value: FileListContextValue = {
    selected: new Set(),
    selecting: false,
    onOpen: fn(),
    getActions: () => actions,
    onToggleSelect: fn(),
    onStartRename: fn(),
    onSubmitRename: fn(),
    onCancelRename: fn(),
    ...overrides,
  }
  return function ListDecorator(Story) {
    return (
      <FileListProvider value={value}>
        <div className="w-48 lg:ml-4">
          <Story />
        </div>
      </FileListProvider>
    )
  }
}

const meta = {
  title: 'Molecules/FileCard',
  component: FileCard,
  decorators: [withList()],
  args: { entry: noteEntry },
  globals: { viewport: { value: 'laptop', isRotated: false } },
} satisfies Meta<typeof FileCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Blob: Story = { args: { entry: photoEntry } }

export const Directory: Story = { args: { entry: folderEntry } }

export const Selected: Story = {
  decorators: [
    withList({ selecting: true, selected: new Set([entryKey(noteEntry)]) }),
  ],
}

export const Renaming: Story = {
  decorators: [withList({ editingKey: entryKey(noteEntry) })],
}
